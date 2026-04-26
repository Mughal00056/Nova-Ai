export const TEMPLATES = {
  react: [
    { name: 'index.html', content: `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body>
  <div id="root"></div>
  <script type="text/babel" src="App.jsx"></script>
</body>
</html>` },
    { name: 'App.jsx', content: `function App() {
  const [count, setCount] = React.useState(0);
  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-sky-400 mb-4 animate-bounce">Nova + React</h1>
      <p className="text-slate-400 mb-8 max-w-md text-center">
        This is a live React application running inside Nova IDE via Babel.
      </p>
      <button 
        onClick={() => setCount(count + 1)}
        className="bg-sky-600 hover:bg-sky-500 px-6 py-3 rounded-full font-bold transition-all transform active:scale-95 shadow-lg shadow-sky-500/20"
      >
        Count is {count}
      </button>
    </div>
  );
}` },
    { name: 'README.md', content: '# React Project\nCreated with Nova IDE.' }
  ],
  vanilla: [
    { name: 'index.html', content: '<!DOCTYPE html>\n<html>\n<head>\n  <link rel="stylesheet" href="style.css">\n</head>\n<body>\n  <h1>Welcome</h1>\n  <script src="main.js"></script>\n</body>\n</html>' },
    { name: 'main.js', content: 'console.log("Hello from Vanilla JS!");' },
    { name: 'style.css', content: 'body { background: #111; color: #fff; font-family: sans-serif; }' }
  ],
  portfolio: [
    { name: 'index.html', content: '<!DOCTYPE html>\n<html>\n<head>\n  <script src="https://cdn.tailwindcss.com"></script>\n</head>\n<body class="bg-black text-white font-sans">\n  <nav class="p-6 flex justify-between">\n    <h1 class="text-xl font-bold">PORTFOLIO</h1>\n    <div class="space-x-6"><span>Works</span><span>About</span></div>\n  </nav>\n  <main class="h-screen flex items-center justify-center">\n    <h2 class="text-6xl font-black">CREATIVE DEVELOPER</h2>\n  </main>\n</body>\n</html>' }
  ]
};
