# Farmer Schemes Platform

A comprehensive e-service platform designed to empower farmers by providing easy access to crop data, government schemes, and agricultural assistance through an AI-powered interface.

## 🌾 Features

- **AI-Powered Assistance**: Intelligent chatbot for farming queries and recommendations
- **Scheme Discovery**: Browse and apply for government agricultural schemes
- **Crop Information**: Search and access detailed crop data and best practices
- **Application Management**: Track scheme applications and status updates
- **Farmer Dashboard**: Personalized dashboard with relevant information
- **Real-time Updates**: Live notifications and status tracking

## 🛠️ Tech Stack

### Frontend
- **React 18** - Modern JavaScript library for building user interfaces
- **Vite** - Fast build tool and development server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Declarative routing for React
- **Axios** - HTTP client for API requests
- **Socket.io** - Real-time communication

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **Firebase Admin** - Backend services and authentication
- **TensorFlow.js** - Machine learning capabilities
- **Natural** - Natural language processing

### Database & Infrastructure
- **Firebase** - Authentication, Firestore database, and hosting
- **Winston** - Logging framework

## 🚀 Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project setup

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/AADHIASARANATAMIZHINIAN/FARMER-SCHEMES.git
   cd farmer-schemes-platform
   ```

2. **Install server dependencies**
   ```bash
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Environment Setup**
   - Create a `.env` file in the root directory
   - Add your Firebase configuration and other environment variables

5. **Firebase Setup**
   - Initialize Firebase project
   - Configure Firestore rules and indexes
   - Set up authentication

### Running the Application

1. **Development Mode** (runs both client and server concurrently)
   ```bash
   npm run dev
   ```

2. **Production Build**
   ```bash
   npm run build
   ```

3. **Run Tests**
   ```bash
   npm test
   ```

## 📁 Project Structure

```
farmer-schemes-platform/
├── client/                 # React frontend application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── AIHelper/   # AI chatbot component
│   │   │   ├── Applications/ # Application management
│   │   │   ├── Auth/       # Authentication components
│   │   │   ├── Crops/      # Crop search and info
│   │   │   ├── Dashboard/  # Farmer dashboard
│   │   │   ├── Profile/    # User profile management
│   │   │   └── Schemes/    # Government schemes
│   │   ├── config/         # Firebase configuration
│   │   ├── hooks/          # Custom React hooks
│   │   └── services/       # API services
│   └── ...
├── server/                 # Node.js backend
│   ├── routes/             # API route handlers
│   ├── middleware/         # Express middleware
│   ├── utils/              # Utility functions
│   └── ...
├── models/                 # Data models
├── scripts/                # Utility scripts
├── logs/                   # Application logs
└── firebase.json           # Firebase configuration
```

## 🔧 Available Scripts

- `npm run dev` - Start development servers (client & server)
- `npm run server` - Start backend server only
- `npm run client` - Start frontend development server
- `npm run build` - Build production client bundle
- `npm test` - Run test suite
- `npm run test:watch` - Run tests in watch mode

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built for farmers by developers who care about agriculture
- Powered by modern web technologies and AI
- Inspired by the need for digital transformation in agriculture

## 📞 Support

For support, email support@farmerschemes.com or create an issue in this repository.