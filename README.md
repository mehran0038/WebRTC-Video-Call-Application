# WebRTC Video Call Application

A modern one-to-one audio and video calling application built with WebRTC technology. This application allows users to make secure peer-to-peer video calls through their web browsers.

## Features

- 🎥 **High-quality video calls** using WebRTC
- 🎤 **Crystal clear audio** with noise cancellation
- 🔒 **Secure peer-to-peer connections** (no data stored on servers)
- 📱 **Responsive design** - works on desktop and mobile
- 🎛️ **Call controls** - mute/unmute audio and video
- 🏠 **Room-based calling** - join rooms with unique IDs
- ⚡ **Real-time signaling** using Socket.IO

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js, Express.js
- **Real-time Communication**: Socket.IO
- **WebRTC**: Peer-to-peer audio/video streaming
- **STUN Servers**: Google's public STUN servers

## Prerequisites

- Node.js (version 14 or higher)
- npm (Node Package Manager)
- Modern web browser with WebRTC support
- Camera and microphone access

## Installation

1. **Clone or download the project files**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```
   
   Or for development with auto-restart:
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

## How to Use

### Starting a Call

1. **Open the application** in your web browser
2. **Allow camera and microphone access** when prompted
3. **Share the Room ID** with the person you want to call
4. **Click "Start Call"** to initiate the call
5. **Wait for the other person** to join the same room

### Joining a Call

1. **Enter the Room ID** provided by the caller
2. **Click "Join Room"**
3. **The call will automatically connect** when both users are in the same room

### During the Call

- **Toggle Video**: Click the video button to turn camera on/off
- **Toggle Audio**: Click the microphone button to mute/unmute
- **End Call**: Click "End Call" to disconnect

## Project Structure

```
webrtc-video-call/
├── index.html          # Main HTML file
├── style.css           # CSS styling
├── script.js           # WebRTC client logic
├── server.js           # Node.js signaling server
├── package.json        # Dependencies and scripts
└── README.md           # This file
```

## Technical Details

### WebRTC Implementation

- **Peer Connection**: Uses RTCPeerConnection for establishing connections
- **Media Streams**: getUserMedia() for camera and microphone access
- **ICE Candidates**: Automatic NAT traversal using STUN servers
- **Signaling**: Socket.IO for offer/answer exchange

### Security Features

- **HTTPS Required**: WebRTC requires secure context in production
- **No Data Storage**: All communication is peer-to-peer
- **Encrypted Streams**: WebRTC automatically encrypts all media

### Browser Compatibility

- ✅ Chrome 56+
- ✅ Firefox 52+
- ✅ Safari 11+
- ✅ Edge 79+

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses nodemon to automatically restart the server when files change.

### Customizing STUN/TURN Servers

Edit the `iceServers` configuration in `script.js`:

```javascript
this.iceServers = {
    iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
        // Add your TURN servers here for better connectivity
        {
            urls: 'turn:your-turn-server.com:3478',
            username: 'username',
            credential: 'password'
        }
    ]
};
```

## Troubleshooting

### Common Issues

1. **Camera/Microphone not working**
   - Check browser permissions
   - Ensure HTTPS in production
   - Try refreshing the page

2. **Connection failed**
   - Check firewall settings
   - Verify STUN server accessibility
   - Try different network

3. **Poor video quality**
   - Check internet bandwidth
   - Close other bandwidth-intensive applications
   - Consider adding TURN servers

### Debug Mode

Open browser developer tools (F12) to see detailed logs and error messages.

## Production Deployment

### Requirements for Production

1. **HTTPS Certificate**: WebRTC requires secure context
2. **TURN Servers**: For users behind restrictive firewalls
3. **Domain Name**: For proper SSL certificate

### Deployment Steps

1. **Set up HTTPS** with a valid SSL certificate
2. **Configure TURN servers** for better connectivity
3. **Update server URL** in client code
4. **Deploy to cloud platform** (Heroku, AWS, etc.)

## Contributing

Feel free to contribute to this project by:

- Reporting bugs
- Suggesting new features
- Submitting pull requests
- Improving documentation

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:

- Create an issue on GitHub
- Check the troubleshooting section
- Review WebRTC documentation

---

**Note**: This application is for educational and demonstration purposes. For production use, consider additional features like user authentication, call recording, and advanced error handling.