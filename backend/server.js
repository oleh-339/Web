const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 5000;

// Той самий регулярний вираз, що й на фронтенді (src/utils/auth.js)
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Повертає query-параметр як рядок ("" якщо його немає).
// Якщо передано не рядок (наприклад, ?search=a&search=b дає масив) — повертає null
const getQueryString = (value) => {
  if (value === undefined) return "";
  return typeof value === "string" ? value : null;
};

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim() !== "";

app.use(cors());
app.use(express.json());

const products = [
  {
    id: 1,
    title: "NeuroEdge Base Capsule",
    category: "Wearable EMG",
    price: 1499,
    inStock: true,
    description:
      "Компактний ЕМГ-трекер для апаратної фіксації м'язової відмови та контролю гіпертрофії.",
    image: "/images/capsule169.png",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/capsule169.png",
        inStock: true,
      },
      {
        name: "Cyber Green",
        hex: "#00ff88",
        image: "/images/capsule169-green.png",
        inStock: true,
      },
      {
        name: "Neon Purple",
        hex: "#a855f7",
        image: "/images/capsule169-purple.png",
        inStock: false,
      },
    ],
  },
  {
    id: 2,
    title: "NeuroEdge Pro Module",
    category: "Wearable EMG",
    price: 2999,
    inStock: true,
    description:
      "Розширена версія з підтримкою високоточного фільтрування шумів, додатковими режимами телеметрії та покращеним акумулятором.",
    image: "/images/capsule-pro.png",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/capsule-pro.png",
        inStock: true,
      },
      {
        name: "Cyber Green",
        hex: "#00ff88",
        image: "/images/capsule-pro-green.png",
        inStock: false,
      },
    ],
  },
  {
    id: 3,
    title: "NeuroEdge Pro Kit",
    category: "Development Kit",
    price: 2200,
    inStock: false,
    description:
      "Повний набір: капсула, комплект гідрогелевих електродів, зарядний кабель та модуль зв'язку.",
    image: "/images/in-progress.jpeg",
    variants: [
      {
        name: "Obsidian Black",
        hex: "#18181b",
        image: "/images/in-progress.jpeg",
        inStock: true,
      },
      {
        name: "Neon Purple",
        hex: "#a855f7",
        image: "/images/in-progress.jpeg",
        inStock: true,
      },
    ],
  },
];

// Імітація бази зареєстрованих користувачів
const users = [
  {
    id: 1,
    name: "Олег Мищишин",
    email: "oleh@lpnu.ua",
    password: "Password123",
  },
];

app.get("/api/products", (req, res) => {
  const category = getQueryString(req.query.category);
  const search = getQueryString(req.query.search);

  if (category === null || search === null) {
    return res.status(400).json({ message: "Некоректні параметри запиту" });
  }

  setTimeout(() => {
    let result = products;

    if (category && category !== "All") {
      result = result.filter(
        (p) => p.category.toLowerCase() === category.toLowerCase(),
      );
    }

    if (search) {
      const searchLower = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.title.toLowerCase().includes(searchLower) ||
          p.description.toLowerCase().includes(searchLower),
      );
    }

    res.json(result);
  }, 333);
});

app.get("/api/products/:id", (req, res) => {
  const productId = parseInt(req.params.id, 10);

  setTimeout(() => {
    const product = products.find((p) => p.id === productId);
    if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: "Товар не знайдено" });
    }
  }, 600);
});

// Реєстрація користувача
app.post("/api/register", (req, res) => {
  const { name, email, password } = req.body || {};

  // Перевірка типів і формату виконується ДО setTimeout,
  // інакше помилка всередині таймера могла б завершити роботу сервера
  if (
    !isNonEmptyString(name) ||
    !isNonEmptyString(email) ||
    typeof password !== "string" ||
    password === ""
  ) {
    return res.status(400).json({ message: "Усі поля є обов'язковими" });
  }

  if (!EMAIL_REGEX.test(email.trim())) {
    return res
      .status(400)
      .json({ message: "Введено некоректний формат електронної пошти" });
  }

  setTimeout(() => {
    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = users.find(
      (u) => u.email.toLowerCase() === normalizedEmail,
    );

    if (existingUser) {
      return res
        .status(409)
        .json({ message: "Користувач із такою електронною поштою вже існує" });
    }

    const newUser = {
      id: users.length + 1,
      name: name.trim(),
      email: normalizedEmail,
      password,
    };

    users.push(newUser);

    return res.status(201).json({
      message: "Реєстрація успішна",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  }, 400);
});

// Вхід користувача
app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};

  if (!isNonEmptyString(email) || typeof password !== "string" || password === "") {
    return res.status(400).json({ message: "Введіть email та пароль" });
  }

  setTimeout(() => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find(
      (u) =>
        u.email.toLowerCase() === normalizedEmail && u.password === password,
    );

    if (!user) {
      return res
        .status(401)
        .json({ message: "Невірна електронна пошта або пароль" });
    }

    return res.json({
      message: "Вхід успішний",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  }, 400);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
