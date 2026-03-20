import { useEffect, useRef, useState, useCallback } from "react";
import socket from "../socket";

const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
  ],
};

export default function VideoCall({ roomId, myId, onClose }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const localVideoRef = useRef(null);
  const peersRef = useRef({});

  // ─── Initialize Media & Socket Listeners ─────────────────────────────────
  useEffect(() => {
    let activeStream = null;

    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => {
        activeStream = stream;
        setLocalStream(stream);
        if (localVideoRef.current) localVideoRef.current.srcObject = stream;
        
        // Let others know we are ready
        socket.emit("video_ready", { roomId });
      })
      .catch((err) => {
        console.error("Camera access denied:", err);
        // We can still establish connection to receive video even if we have no camera
      });

    const createPeer = (target, stream = activeStream) => {
      const peer = new RTCPeerConnection(ICE_SERVERS);
      peersRef.current[target] = peer;

      if (stream) {
        stream.getTracks().forEach((track) => peer.addTrack(track, stream));
      }

      peer.ontrack = (event) => {
        setRemoteStreams((prev) => ({
          ...prev,
          [target]: event.streams[0],
        }));
      };

      peer.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit("webrtc_ice", { target, candidate: event.candidate });
        }
      };

      return peer;
    };

    // When someone else is ready, we send them an offer
    socket.on("user_video_ready", async (target) => {
      if (target === myId) return;
      const peer = createPeer(target, activeStream);

      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socket.emit("webrtc_offer", { target, offer });
    });

    socket.on("webrtc_offer", async ({ sender, offer }) => {
      const peer = createPeer(sender, activeStream);
      await peer.setRemoteDescription(new RTCSessionDescription(offer));
      
      const answer = await peer.createAnswer();
      await peer.setLocalDescription(answer);
      socket.emit("webrtc_answer", { target: sender, answer });
    });

    socket.on("webrtc_answer", async ({ sender, answer }) => {
      const peer = peersRef.current[sender];
      if (peer) {
        await peer.setRemoteDescription(new RTCSessionDescription(answer));
      }
    });

    socket.on("webrtc_ice", async ({ sender, candidate }) => {
      const peer = peersRef.current[sender];
      if (peer) {
        try {
          await peer.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (e) {
          console.error("Error adding ice candidate", e);
        }
      }
    });

    // Cleanup when someone leaves
    socket.on("users_update", (users) => {
      const activeIds = new Set(users.map(u => u.socketId));
      setRemoteStreams(prev => {
        const next = { ...prev };
        for (const id in next) {
          if (!activeIds.has(id)) {
            if (peersRef.current[id]) {
              peersRef.current[id].close();
              delete peersRef.current[id];
            }
            delete next[id];
          }
        }
        return next;
      });
    });

    return () => {
      if (activeStream) {
        activeStream.getTracks().forEach(t => t.stop());
      }
      Object.values(peersRef.current).forEach(peer => peer.close());
      socket.off("user_video_ready");
      socket.off("webrtc_offer");
      socket.off("webrtc_answer");
      socket.off("webrtc_ice");
      // Don't turn off users_update because Room.jsx also uses it, 
      // but in React each listener is separate. So we can safely do:
      socket.off("users_update");
    };
  }, [roomId, myId]);

  return (
    <div className="fixed top-20 left-64 z-40 bg-white p-3 rounded-xl shadow-xl border border-[#e5e7eb] w-72 flex flex-col gap-3">
      <div className="flex justify-between items-center px-1">
        <h3 className="text-xs font-bold text-[#1f2937]">Live Video Call</h3>
        <button onClick={onClose} className="text-gray-400 hover:text-red-500">
          <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>
      
      <div className="flex flex-col gap-2">
        {/* Local Video */}
        <div className="relative rounded-lg overflow-hidden bg-black aspect-video">
          <video
            ref={localVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover transform -scale-x-100"
          />
          <div className="absolute bottom-1 left-2 text-[10px] text-white font-medium bg-black/50 px-1.5 rounded">
            You
          </div>
        </div>

        {/* Remote Videos */}
        {Object.entries(remoteStreams).map(([peerId, stream]) => (
          <div key={peerId} className="relative rounded-lg overflow-hidden bg-black aspect-video">
            <RemoteVideo stream={stream} />
            <div className="absolute bottom-1 left-2 text-[10px] text-white font-medium bg-black/50 px-1.5 rounded">
              Peer
            </div>
          </div>
        ))}

        {Object.keys(remoteStreams).length === 0 && (
          <div className="text-[10px] text-gray-500 text-center py-2">
            Waiting for others to join...
          </div>
        )}
      </div>
    </div>
  );
}

// Small helper to handle remote video ref
function RemoteVideo({ stream }) {
  const ref = useRef(null);
  useEffect(() => {
    if (ref.current && stream) {
      ref.current.srcObject = stream;
    }
  }, [stream]);
  return <video ref={ref} autoPlay playsInline className="w-full h-full object-cover transform -scale-x-100" />;
}
