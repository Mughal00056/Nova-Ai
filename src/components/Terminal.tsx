import React, { useEffect, useRef, useState } from 'react';
import { Terminal as XTerm } from 'xterm';
import { FitAddon } from 'xterm-addon-fit';
import 'xterm/css/xterm.css';

export default function Terminal() {
  const terminalRef = useRef<HTMLDivElement>(null);
  const xtermRef = useRef<XTerm | null>(null);
  const [cwd, setCwd] = useState('~/nova-project');

  useEffect(() => {
    if (!terminalRef.current) return;

    const term = new XTerm({
      cursorBlink: true,
      theme: {
        background: '#0d1117',
        foreground: '#c9d1d9',
        cursor: '#58a6ff',
        black: '#30363d',
        red: '#f85149',
        green: '#3fb950',
        yellow: '#d29922',
        blue: '#58a6ff',
        magenta: '#bc8cff',
        cyan: '#39c5cf',
        white: '#b1bac4',
        brightBlack: '#484f58',
        brightRed: '#ff7b72',
        brightGreen: '#56d364',
        brightYellow: '#e3b341',
        brightBlue: '#79c0ff',
        brightMagenta: '#d2a8ff',
        brightCyan: '#56d4dd',
        brightWhite: '#ffffff'
      },
      fontSize: 13,
      fontFamily: '"JetBrains Mono", monospace',
      rows: 12,
      letterSpacing: 0,
      cursorStyle: 'block'
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);

    term.open(terminalRef.current);
    fitAddon.fit();

    term.writeln('\x1b[1;36mNova IDE Terminal v2.4.0\x1b[0m');
    term.writeln('Type "help" to see available commands.\r\n');
    term.write(`\x1b[1;34m${cwd}\x1b[0m $ `);

    let currentLine = '';

    term.onData(data => {
      const code = data.charCodeAt(0);
      if (code === 13) { // Enter
        term.write('\r\n');
        handleCommand(currentLine, term);
        currentLine = '';
        term.write(`\x1b[1;34m${cwd}\x1b[0m $ `);
      } else if (code === 127) { // Backspace
        if (currentLine.length > 0) {
          currentLine = currentLine.slice(0, -1);
          term.write('\b \b');
        }
      } else if (code < 32) {
        // Control keys
      } else {
        currentLine += data;
        term.write(data);
      }
    });

    xtermRef.current = term;

    const handleResize = () => fitAddon.fit();
    window.addEventListener('resize', handleResize);

    return () => {
      term.dispose();
      window.removeEventListener('resize', handleResize);
    };
  }, [cwd]);

  const handleCommand = (cmd: string, term: XTerm) => {
    const args = cmd.trim().split(' ');
    const command = args[0].toLowerCase();
    
    switch (command) {
      case 'help':
        term.writeln('SYSTEM COMMANDS:');
        term.writeln('  ls, cd, pwd, clear, date, whoami, echo');
        term.writeln('DEVELOPMENT:');
        term.writeln('  npm install, npm run, run, build, code .');
        term.writeln('GIT SIMULATION:');
        term.writeln('  git status, git add, git commit, git push');
        term.writeln('AI:');
        term.writeln('  nova explain, nova fix');
        break;
      case 'ls':
        term.writeln('index.html  App.jsx  styles/  assets/  package.json');
        break;
      case 'pwd':
        term.writeln(cwd);
        break;
      case 'clear':
        term.clear();
        break;
      case 'whoami':
        term.writeln('nova-user');
        break;
      case 'date':
        term.writeln(new Date().toLocaleString());
        break;
      case 'npm':
        if (args[1] === 'install') {
          term.writeln('Installing dependencies...');
          setTimeout(() => term.writeln('Added 42 packages in 2s.'), 1000);
        } else if (args[1] === 'run' && args[2] === 'dev') {
          term.writeln('> nova-app@0.1.0 dev');
          term.writeln('> vite');
          term.writeln('\x1b[32m  VITE v5.0.0  ready in 150 ms\x1b[0m');
          term.writeln('  ➜  Local:   \x1b[36mhttp://localhost:3000/\x1b[0m');
        } else {
          term.writeln(`Unknown npm script: ${args.slice(1).join(' ')}`);
        }
        break;
      case 'git':
        if (args[1] === 'status') {
           term.writeln('On branch main');
           term.writeln('Changes not staged for commit:');
           term.writeln('  \x1b[31mmodified: App.jsx\x1b[0m');
        } else if (args[1] === 'commit') {
           term.writeln('[main 4a3b2c1] ' + args.slice(2).join(' '));
        } else {
           term.writeln('Git simulation active.');
        }
        break;
      case 'nova':
        term.writeln('\x1b[35mNova AI is analyzing your code workspace...\x1b[0m');
        break;
      case '':
        break;
      default:
        term.writeln(`nova-sh: command not found: ${command}`);
    }
  };

  return (
    <div className="h-full bg-black flex flex-col">
      <div ref={terminalRef} className="flex-1 overflow-hidden" />
    </div>
  );
}
