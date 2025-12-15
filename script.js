class WebRTCCall {
    constructor() {
        this.localVideo = document.getElementById('localVideo');
        this.remoteVideo = document.getElementById('remoteVideo');
        this.connectionStatus = document.getElementById('connectionStatus');
        this.roomIdInput = document.getElementById('roomId');
        this.currentRoomIdSpan = document.getElementById('currentRoomId');
        
        // Buttons
        this.startCallBtn = document.getElementById('startCall');
        this.endCallBtn = document.getElementById('endCall');
        this.joinRoomBtn = document.getElementById('joinRoom');
        this.toggleVideoBtn = document.getElementById('toggleVideo');
        this.toggleAudioBtn = document.getElementById('toggleAudio');
        
        // WebRTC variables
        this.peerConnection = null;
        this.localStream = null;
        this.socket = null;
        this.currentRoomId = null;
        this.isVideoEnabled = true;
        this.isAudioEnabled = true;
        
        // STUN/TURN servers configuration
        this.iceServers = {
            iceServers: [
                { urls: 'stun:stun.l.google.com:19302' },
                { urls: 'stun:stun1.l.google.com:19302' }
            ]
        };
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.generateRoomId();
        this.connectToSignalingServer();
    }
    
    setupEventListeners() {
        this.startCallBtn.addEventListener('click', () => this.startCall());
        this.endCallBtn.addEventListener('click', () => this.endCall());
        this.joinRoomBtn.addEventListener('click', () => this.joinRoom());
        this.toggleVideoBtn.addEventListener('click', () => this.toggleVideo());
        this.toggleAudioBtn.addEventListener('click', () => this.toggleAudio());
        
        this.roomIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.joinRoom();
            }
        });
    }
    
    generateRoomId() {
        this.currentRoomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        this.currentRoomIdSpan.textContent = this.currentRoomId;
        this.roomIdInput.value = this.currentRoomId;
    }
    
    connectToSignalingServer() {
        // Connect to Socket.IO server
        this.socket = io('http://localhost:3000');
        
        this.socket.on('connect', () => {
            console.log('Connected to signaling server');
            this.updateConnectionStatus('Connected', 'connected');
        });
        
        this.socket.on('disconnect', () => {
            console.log('Disconnected from signaling server');
            this.updateConnectionStatus('Disconnected', 'disconnected');
        });
        
        this.socket.on('connect_error', (error) => {
            console.error('Signaling server error:', error);
            this.updateConnectionStatus('Error', 'error');
        });
        
        // Handle signaling messages
        this.socket.on('offer', (data) => this.handleOffer(data.offer));
        this.socket.on('answer', (data) => this.handleAnswer(data.answer));
        this.socket.on('ice-candidate', (data) => this.handleIceCandidate(data.candidate));
        this.socket.on('user-joined', (data) => console.log('User joined:', data.userId));
        this.socket.on('user-left', (data) => {
            console.log('User left:', data.userId);
            this.endCall();
        });
    }
    
    updateConnectionStatus(status, className) {
        this.connectionStatus.textContent = status;
        this.connectionStatus.className = `connection-status ${className}`;
    }
    
    async startCall() {
        try {
            this.updateConnectionStatus('Starting call...', 'connecting');
            
            // Get user media
            this.localStream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: true
            });
            
            this.localVideo.srcObject = this.localStream;
            
            // Create peer connection
            this.peerConnection = new RTCPeerConnection(this.iceServers);
            
            // Add local stream to peer connection
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });
            
            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                this.remoteVideo.srcObject = event.streams[0];
            };
            
            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    this.socket.emit('ice-candidate', {
                        candidate: event.candidate,
                        roomId: this.currentRoomId
                    });
                }
            };
            
            // Create and send offer
            const offer = await this.peerConnection.createOffer();
            await this.peerConnection.setLocalDescription(offer);
            
            this.socket.emit('offer', {
                offer: offer,
                roomId: this.currentRoomId
            });
            
            this.startCallBtn.disabled = true;
            this.endCallBtn.disabled = false;
            this.updateConnectionStatus('Call Active', 'connected');
            
        } catch (error) {
            console.error('Error starting call:', error);
            alert('Error accessing camera/microphone. Please check permissions.');
            this.updateConnectionStatus('Error', 'error');
        }
    }
    
    async joinRoom() {
        const roomId = this.roomIdInput.value.trim();
        if (!roomId) {
            alert('Please enter a room ID');
            return;
        }
        
        this.currentRoomId = roomId;
        this.currentRoomIdSpan.textContent = this.currentRoomId;
        
        // Send join room message
        this.socket.emit('join-room', this.currentRoomId);
        
        this.joinRoomBtn.textContent = 'Joined';
        this.joinRoomBtn.disabled = true;
    }
    
    
    async handleOffer(offer) {
        try {
            // Get user media if not already done
            if (!this.localStream) {
                this.localStream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });
                this.localVideo.srcObject = this.localStream;
            }
            
            // Create peer connection
            this.peerConnection = new RTCPeerConnection(this.iceServers);
            
            // Add local stream
            this.localStream.getTracks().forEach(track => {
                this.peerConnection.addTrack(track, this.localStream);
            });
            
            // Handle remote stream
            this.peerConnection.ontrack = (event) => {
                this.remoteVideo.srcObject = event.streams[0];
            };
            
            // Handle ICE candidates
            this.peerConnection.onicecandidate = (event) => {
                if (event.candidate) {
                    this.socket.emit('ice-candidate', {
                        candidate: event.candidate,
                        roomId: this.currentRoomId
                    });
                }
            };
            
            // Set remote description and create answer
            await this.peerConnection.setRemoteDescription(offer);
            const answer = await this.peerConnection.createAnswer();
            await this.peerConnection.setLocalDescription(answer);
            
            this.socket.emit('answer', {
                answer: answer,
                roomId: this.currentRoomId
            });
            
            this.startCallBtn.disabled = true;
            this.endCallBtn.disabled = false;
            this.updateConnectionStatus('Call Active', 'connected');
            
        } catch (error) {
            console.error('Error handling offer:', error);
        }
    }
    
    async handleAnswer(answer) {
        try {
            await this.peerConnection.setRemoteDescription(answer);
        } catch (error) {
            console.error('Error handling answer:', error);
        }
    }
    
    async handleIceCandidate(candidate) {
        try {
            await this.peerConnection.addIceCandidate(candidate);
        } catch (error) {
            console.error('Error handling ICE candidate:', error);
        }
    }
    
    toggleVideo() {
        if (this.localStream) {
            const videoTrack = this.localStream.getVideoTracks()[0];
            if (videoTrack) {
                videoTrack.enabled = !videoTrack.enabled;
                this.isVideoEnabled = videoTrack.enabled;
                
                this.toggleVideoBtn.querySelector('.text').textContent = 
                    this.isVideoEnabled ? 'Video' : 'Video Off';
                this.toggleVideoBtn.style.opacity = this.isVideoEnabled ? '1' : '0.6';
            }
        }
    }
    
    toggleAudio() {
        if (this.localStream) {
            const audioTrack = this.localStream.getAudioTracks()[0];
            if (audioTrack) {
                audioTrack.enabled = !audioTrack.enabled;
                this.isAudioEnabled = audioTrack.enabled;
                
                this.toggleAudioBtn.querySelector('.text').textContent = 
                    this.isAudioEnabled ? 'Audio' : 'Audio Off';
                this.toggleAudioBtn.style.opacity = this.isAudioEnabled ? '1' : '0.6';
            }
        }
    }
    
    endCall() {
        // Stop local stream
        if (this.localStream) {
            this.localStream.getTracks().forEach(track => track.stop());
            this.localStream = null;
        }
        
        // Close peer connection
        if (this.peerConnection) {
            this.peerConnection.close();
            this.peerConnection = null;
        }
        
        // Clear video elements
        this.localVideo.srcObject = null;
        this.remoteVideo.srcObject = null;
        
        // Reset UI
        this.startCallBtn.disabled = false;
        this.endCallBtn.disabled = true;
        this.joinRoomBtn.disabled = false;
        this.joinRoomBtn.textContent = 'Join Room';
        
        // Reset media controls
        this.isVideoEnabled = true;
        this.isAudioEnabled = true;
        this.toggleVideoBtn.querySelector('.text').textContent = 'Video';
        this.toggleAudioBtn.querySelector('.text').textContent = 'Audio';
        this.toggleVideoBtn.style.opacity = '1';
        this.toggleAudioBtn.style.opacity = '1';
        
        this.updateConnectionStatus('Disconnected', 'disconnected');
        
        // Send leave room message
        if (this.socket) {
            this.socket.emit('leave-room', this.currentRoomId);
        }
    }
    
}

// Initialize the WebRTC call when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new WebRTCCall();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (window.webrtcCall) {
        window.webrtcCall.endCall();
    }
});
