const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

const products = [
  {
    id: 1,
    title: "NeuroEdge Base Capsule",
    category: "Wearable EMG",
    price: 1499,
    inStock: true,
    description: "Компактний ЕМГ-трекер для апаратної фіксації м'язової відмови та контролю гіпертрофії.",
    image: "/images/capsule169.png",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/capsule169.png",
        inStock: true
      },
      {
        name: "Cyber Green",
        hex: "#00ff88",
        image: "/images/capsule169-green.png",
        inStock: true
      },
      {
        name: "Neon Purple",
        hex: "#a855f7",
        image: "/images/capsule169-purple.png",
        inStock: false
      }
    ]
  },
  {
    id: 2,
    title: "NeuroEdge Pro Module",
    category: "Wearable EMG",
    price: 2999,
    inStock: true,
    description: "Розширена версія з підтримкою високоточного фільтрування шумів, додатковими режимами телеметрії та покращеним акумулятором.",
    image: "/images/capcule-pro.png",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/capcule-pro.png",
        inStock: true
      },
      {
        name: "Cyber Green",
        hex: "#00ff88",
        image: "/images/capcule-pro-green.png",
        inStock: false
      }
    ]
  },
  {
    id: 3,
    title: "NeuroEdge Pro Kit",
    category: "Development Kit",
    price: 2200,
    inStock: false,
    description: "Повний набір: капсула, комплект гідрогелевих електродів, зарядний кабель та модуль зв'язку.",
    image: "/images/in-progress.jpeg",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/in-progress.jpeg",
        inStock: true
      },
      {
        name: "Neon Purple",
        hex: "#a855f7",
        image: "/images/in-progress.jpeg",
        inStock: true
      }
    ]
  }
];

app.get('/api/products', (req, res) => {
  const { category, search } = req.query;

  setTimeout(() => {
    let result = products;

    if (category && category !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }

    res.json(result);
  }, 333);
});

app.get('/api/products/:id', (req, res) => {
  const productId = parseInt(req.params.id);
  
  setTimeout(() => {
    const product = products.find(p => p.id === productId);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Товар не знайдено' });
    }
  }, 600);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});