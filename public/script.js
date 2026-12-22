const menu = document.querySelector('#menu');
const navigation = document.querySelector('#links');
function showMenu(open) {
  menu.setAttribute('aria-expanded',String(open));
  navigation.classList.toggle('open',open);
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  showMenu(open);
  if (open) navigation.querySelector('a').focus({preventScroll:true});
};
document.addEventListener('click',event => {
  if (!menu.contains(event.target)) showMenu(false);
  const anchor = event.target.closest('a');
  if (anchor?.hash === '#achievements') document.getElementById('achievements').open = true;
});
document.addEventListener('keydown',event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin',event => {
  if (!event.target.closest('header')) showMenu(false);
});
function expandTarget() {
  const target=document.getElementById(location.hash.slice(1));
  if (target?.matches('details')) target.open = true;
}
expandTarget();
window.addEventListener('hashchange',expandTarget);
const links = Array.from(navigation.querySelectorAll('a'));
const sections = links.map(link => document.querySelector(link.hash));
function trackSections() {
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight*.36);
  links.forEach((link,i) => {
    if (i === current && document.querySelector('#contact').getBoundingClientRect().top > innerHeight*.55)
      link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  });
}
trackSections();
window.addEventListener('scroll',trackSections,{passive:true});
window.addEventListener('resize',trackSections);

// Interactive terminal, with simulated responses only.

const terminalForm = document.getElementById('terminalForm');
const terminalInput = document.getElementById('terminalInput');
const terminalBody = document.getElementById('terminalBody');

if (terminalForm && terminalInput && terminalBody) {
  let isScanning = false;

  const appendLine = (text, className = '') => {
    const line = document.createElement('div');
    line.className = `terminal-line ${className}`;
    line.textContent = text;
    terminalBody.appendChild(line);
    terminalBody.scrollTop = terminalBody.scrollHeight;
  };

  const handleCommand = async (cmd) => {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    appendLine(`manojprasad@sandbox:~$ ${trimmed}`, 'text-white');
    terminalInput.value = '';

    const parts = trimmed.toLowerCase().split(' ');
    const command = parts[0];

    if (command === 'help') {
      appendLine('Available commands:', 'text-muted');
      appendLine('  help      - Display this help message');
      appendLine('  scan      - Run vulnerability & port scanner simulation');
      appendLine('  alerts    - Fetch simulated real-time threat detection logs');
      appendLine('  clear     - Clear the terminal screen');
      appendLine('');
    } else if (command === 'clear') {
      terminalBody.replaceChildren();
    } else if (command === 'scan') {
      if (isScanning) {
        appendLine('[-] A scan is already in progress.', 'text-danger');
        return;
      }
      isScanning = true;
      terminalInput.disabled = true;
      toggleCommands(true);
      appendLine('[~] Initializing Network Port Scan...', 'text-warning');
      appendLine('');

      const scanLines = [
        { text: '[~] Probing active endpoints on subnet 192.168.1.0/24...', color: '' },
        { text: '[+] Host detected: 192.168.1.45 (Linux SOC Server)', color: 'text-success' },
        { text: '[~] Scanning top 1000 TCP ports...', color: '' },
        { text: '[!] Warning: Port 22 (SSH) open - Version: OpenSSH 8.2p1', color: 'text-warning' },
        { text: '[!] Warning: Port 80 (HTTP) open - Version: Apache httpd 2.4.41', color: 'text-warning' },
        { text: '[+] Scan complete. 2 security warnings found.', color: 'text-success' },
        { text: '', color: '' }
      ];

      for (let i = 0; i < scanLines.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 600));
        appendLine(scanLines[i].text, scanLines[i].color);
      }
      isScanning = false;
      terminalInput.disabled = false;
      toggleCommands(false);
      terminalInput.focus({preventScroll:true});
    } else if (command === 'alerts') {
      const now = new Date().toLocaleTimeString();
      appendLine(`[SOC ALERT] ${now} - Malicious payload signature detected in HTTP POST body.`, 'text-warning');
      appendLine(`[SOC ALERT] ${now} - Blocked potential SQL injection attempt from 185.220.101.4.`, 'text-warning');
      appendLine(`[SOC ALERT] ${now} - SSH login brute-force attempt blocked on host 192.168.1.45.`, 'text-warning');
      appendLine('');
    } else {
      appendLine(`Command not found: '${trimmed}'. Type 'help' for assistance.`, 'text-danger');
      appendLine('');
    }
  };

  terminalForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!isScanning) {
      handleCommand(terminalInput.value);
    }
  });

  const buttons = document.querySelectorAll('.commands button');
  function toggleCommands(disabled) {
    buttons.forEach(button => { button.disabled = disabled; });
    terminalForm.querySelector('button').disabled = disabled;
  }
  buttons.forEach(button => button.onclick = () => handleCommand(button.textContent));
  // Keep focus on input when clicking terminal
  terminalBody.parentElement.addEventListener('click', () => {
    if (!isScanning && !window.getSelection().toString()) terminalInput.focus({preventScroll:true});
  });
}


