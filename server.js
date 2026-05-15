const express = require("express");

// Importamos validator
const { check, validationResult } = require("express-validator");

// Importamos bcrypt
const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

const app = express();

// Permite JSON
app.use(express.json());

// Base de datos temporal
const users = [];

// ==========================
// REGISTRO
// ==========================
app.post(
    "/register",

    // VALIDACIONES
    [

        check("name", "El nombre es obligatorio")
            .not()
            .isEmpty(),

        check("email", "Debe ser un email válido")
            .isEmail(),

        check(
            "password",
            "La contraseña debe tener mínimo 6 caracteres"
        ).isLength({ min: 6 })

    ],

    // CONTROLADOR
    (req, res) => {

        // Obtener errores
        const errors = validationResult(req);

        // Si hay errores
        if (!errors.isEmpty()) {

            return res.status(400).json({
                errores: errors.array()
            });

        }

        // Obtener datos
        const { name, email, password } = req.body;

        // Verificar si el email ya existe
        const userExists = users.find(
            user => user.email === email
        );

        if (userExists) {

            return res.status(400).json({
                mensaje: "El correo ya está registrado"
            });

        }

        // Encriptar contraseña
        const hashedPassword = bcrypt.hashSync(password, 10);

        // Crear usuario
        const newUser = {
            id: users.length + 1,
            name,
            email,

            // Guardamos contraseña encriptada
            password: hashedPassword
        };

        // Guardar usuario
        users.push(newUser);

      

        // Respuesta
        res.json({
            mensaje: "Usuario registrado",
            usuario: newUser
        });

    }
);

// ==========================
// LOGIN
// ==========================
app.post("/login", (req, res) => {

    // Obtener datos
    const { email, password } = req.body;

    // Buscar usuario por email
    const user = users.find(
        user => user.email === email
    );

    // Verificar si existe
    if (!user) {

        return res.status(400).json({
            mensaje: "Correo incorrecto"
        });

    }

    // Comparar contraseña
    const validPassword = bcrypt.compareSync(
        password,
        user.password
    );

    // Verificar contraseña
    if (!validPassword) {

        return res.status(400).json({
            mensaje: "Contraseña incorrecta"
        });

    }

    // Crear token
const token = jwt.sign(

    {
        id: user.id,
        email: user.email
    },

    "clave_secreta",

    {
        expiresIn: "1h"
    }

);

// Login correcto
res.json({
    mensaje: "Login exitoso",

    token,

    usuario: {
        id: user.id,
        name: user.name,
        email: user.email
    }
});


});

// Ruta principal
app.get("/", (req, res) => {

    res.send("API funcionando");

});

// Servidor
app.listen(3000, () => {

    console.log("Servidor corriendo en puerto 3000");

});