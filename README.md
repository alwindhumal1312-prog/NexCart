NexCart/
├── backend/
│   ├── config/             # Cloudinary & MongoDB database connections
│   │   ├── cloudinary.js
│   │   └── db.js
│   ├── controllers/        # MERN API controllers
│   │   ├── adminController.js
│   │   ├── authController.js
│   │   ├── cartController.js
│   │   ├── categoryController.js
│   │   ├── orderController.js
│   │   ├── productController.js
│   │   ├── reviewController.js
│   │   ├── userController.js
│   │   └── wishlistController.js
│   ├── middleware/         # Custom authentication & image upload middleware
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/             # Mongoose schemas (MongoDB Models)
│   │   ├── Cart.js
│   │   ├── Category.js
│   │   ├── Coupon.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Review.js
│   │   ├── User.js
│   │   └── Wishlist.js
│   ├── routes/             # Backend routing endpoint configurations
│   ├── utils/              # Server helper utilities
│   ├── seed.js             # 25 Categories & 150 Products Database Seeder
│   ├── server.js           # Express.js backend server mount point
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── public/             # Browser public folder
│   │   ├── favicon.png     # Transparent glowing favicon (Text-free logo mark)
│   │   ├── favicon.svg     # Clean tab SVG favicon mark
│   │   └── icons.svg       # Social SVG icons pack
│   ├── src/
│   │   ├── assets/         # App visual asset files
│   │   │   ├── logo.png    # HD Transparent website logo (yellow & blue glowing theme)
│   │   │   ├── logo.svg    # Transparent SVG brand logo
│   │   │   └── hero.png    # Home hero banner image
│   │   ├── components/     # React functional components
│   │   │   ├── layout/     # Structural modules (Navbar, Footer, Layout)
│   │   │   │   ├── Navbar.jsx  # Double-tier navigation & Search suggestions
│   │   │   │   ├── Footer.jsx  # Layout Footer with links
│   │   │   │   └── Layout.jsx
│   │   │   ├── products/   # Product listing cards
│   │   │   │   └── ProductCard.jsx  # Product card grid element
│   │   │   └── ui/         # Design UI components (Button, Input, Skeletons)
│   │   │       ├── Button.jsx
│   │   │       ├── Input.jsx
│   │   │       ├── Skeleton.jsx  # Shimmer loading templates
│   │   │       └── RatingStars.jsx
│   │   ├── context/        # React Context global states (Auth, Cart, Theme, Wishlist)
│   │   ├── pages/          # Full page views
│   │   │   ├── admin/      # Admin panels dashboard & lists
│   │   │   │   ├── AdminDashboard.jsx
│   │   │   │   ├── AdminProducts.jsx
│   │   │   │   └── AdminOrders.jsx
│   │   │   ├── Home.jsx    # NexCart Landing / Home page
│   │   │   ├── Products.jsx # Category list & Instant state-filters grid
│   │   │   ├── ProductDetail.jsx # Product full view & details
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── Cart.jsx
│   │   ├── services/       # Axios API request clients
│   │   ├── utils/          # Frontend utility helpers (formatPrice, etc.)
│   │   ├── App.jsx         # React application router setups
│   │   ├── main.jsx        # React application bootstrap file
│   │   ├── App.css
│   │   └── index.css       # Core Tailwind CSS & custom design configurations
│   ├── index.html          # Main HTML root frame
│   ├── vite.config.js      # Vite build configurations
│   └── package.json
│
├── nexcart_logo_hd.png     # Transparent HD website logo (Copy)
└── nexcart_favicon_hd.png  # Transparent HD favicon logo mark (Copy)
