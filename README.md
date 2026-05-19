# Frontend React - Sistema de Autenticación

Frontend moderno en React con sistema completo de autenticación integrado con el backend PHP.

## 🚀 Características

- ✅ Login y Register con validación
- ✅ Protección de rutas (ProtectedRoute)
- ✅ Context API para gestión de autenticación
- ✅ Integración con backend PHP
- ✅ Diseño responsive y moderno
- ✅ Manejo de errores y estados de carga
- ✅ Logout automático

## 📋 Requisitos

- Node.js 16+ 
- npm o yarn
- Backend PHP corriendo en `http://localhost:8000`

## 🔧 Instalación

1. **Instalar dependencias:**
```bash
npm install
```

2. **Crear archivo `.env` (copiar de `.env.example`):**
```bash
cp .env.example .env
```

3. **Configurar URL del backend:**
```env
VITE_API_URL=http://localhost:8000
```

## 🏃 Ejecutar

**Modo desarrollo:**
```bash
npm run dev
```

Accede a `http://localhost:5173/`

## 📁 Estructura

```
src/
├── context/
│   └── AuthContext.jsx         # Context para autenticación global
├── pages/
│   ├── Home.jsx               # Página principal (protegida)
│   ├── Login.jsx              # Página de login
│   └── Register.jsx           # Página de registro
├── components/
│   └── ProtectedRoute.jsx     # Componente para rutas protegidas
├── styles/
│   ├── Home.css               # Estilos de home
│   └── Auth.css               # Estilos de autenticación
└── App.jsx                    # Enrutamiento y setup
```

## 🔐 Flujo de Autenticación

1. **Login** → `/api/auth/login`
2. **Verificación** → `/api/auth/sso-status` (al cargar)
3. **Rutas protegidas** → Requieren autenticación
4. **Logout** → `/api/auth/sso-logout`

## 🐛 Configuración CORS

El backend debe permitir CORS:

```php
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
```

¡Listo para usar! 🎉
