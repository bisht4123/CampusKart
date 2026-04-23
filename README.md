# CampusKart 🎓🛒

CampusKart is a peer-to-peer marketplace designed specifically for university students. It allows students to buy, sell, and request products within their campus community, fostering a sustainable and affordable ecosystem.

## 🚀 Features

- **User Authentication**: Secure signup and login with email OTP verification.
- **Product Management**: List products with images, descriptions, categories, and prices.
- **Course-Specific Filtering**: Browse products based on student courses (BTECH, BCA, MCA, etc.).
- **Real-time Chat**: Connect buyers and sellers directly using Socket.io.
- **Request System**: If you can't find what you're looking for, post a request!
- **User Profiles**: Manage your listings, requests, and personal information.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, React Router.
- **Backend**: Node.js, Express.js.
- **Database**: MongoDB (Mongoose ODM).
- **Real-time Communication**: Socket.io.
- **Authentication**: JSON Web Tokens (JWT), Bcrypt.js, Nodemailer (for OTP).
- **File Uploads**: Multer.

## 📦 Installation & Setup

### Prerequisites
- Node.js installed.
- MongoDB instance (Local or Atlas).

### 1. Clone the Repository
```bash
git clone https://github.com/bisht4123/CampusKart.git
cd CampusKart
```

### 2. Backend Setup
```bash
cd backend
npm install
```
Create a `.env` file in the `backend` directory:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_uri
JWT_SECRET=your_jwt_secret
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=CampusKart <your_email@gmail.com>
```
Start the backend server:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
npm run dev
```

## 📝 Usage

1. **Signup**: Create an account using your student details. Select your course from the dropdown.
2. **Verify**: Check your email for the OTP to activate your account.
3. **Explore**: Browse the home page for listed products or use the search/filter features.
4. **Sell**: Click on 'Add Product' to list your items.
5. **Chat**: Message sellers directly to negotiate or arrange a pickup.

## 🤝 Contributing

Contributions are welcome! Feel free to open issues or submit pull requests to improve the platform.

## 📄 License

This project is licensed under the ISC License.
