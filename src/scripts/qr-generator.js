import QRCode from 'qrcode';

const input = document.getElementById('friend-code');
const generateBtn = document.getElementById('generate-btn');
const canvas = document.getElementById('qr-canvas');
const qrPreview = document.getElementById('qr-preview');
const downloadBtn = document.getElementById('download-btn');
const copyBtn = document.getElementById('copy-btn');
const errorMsg = document.getElementById('error-msg');
const toast = document.getElementById('toast');

function sanitizeCode(val) {
  return val.replace(/[\s-]/g, '');
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.classList.remove('hidden');
}

function hideError() {
  errorMsg.classList.add('hidden');
}

function showPreview() {
  qrPreview.classList.remove('hidden');
}

function hidePreview() {
  qrPreview.classList.add('hidden');
}

async function generateQR() {
  hideError();
  const raw = input.value;
  const code = sanitizeCode(raw);

  if (!/^\d+$/.test(code)) {
    showError('Please enter numbers only (digits 0-9).');
    hidePreview();
    return;
  }
  if (code.length < 6 || code.length > 12) {
    showError(`Your code has ${code.length} digits. Please enter 6 to 12 digits.`);
    hidePreview();
    return;
  }

  try {
    await QRCode.toCanvas(canvas, code, {
      width: 256,
      margin: 2,
      color: { dark: '#0f172a', light: '#ffffff' },
    });
    showPreview();
  } catch {
    showError('Failed to generate QR code. Please try again.');
    hidePreview();
  }
}

generateBtn.addEventListener('click', generateQR);

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateQR();
});

// Auto-strip spaces and hyphens as user types
input.addEventListener('input', () => {
  const pos = input.selectionStart;
  const before = input.value;
  const cleaned = before.replace(/[^\d\s-]/g, '');
  if (cleaned !== before) {
    input.value = cleaned;
  }
});

downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  const code = sanitizeCode(input.value);
  link.download = `dbl-qr-${code}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
});

copyBtn.addEventListener('click', async () => {
  const code = sanitizeCode(input.value);
  const url = new URL(window.location.href);
  url.searchParams.set('code', code);
  url.hash = '';
  try {
    await navigator.clipboard.writeText(url.toString());
    showToast('Link copied to clipboard!');
  } catch {
    // Fallback
    const ta = document.createElement('textarea');
    ta.value = url.toString();
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    showToast('Link copied to clipboard!');
  }
});

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.remove('hidden', 'opacity-0');
  toast.classList.add('opacity-100');
  setTimeout(() => {
    toast.classList.add('opacity-0');
    toast.classList.remove('opacity-100');
    setTimeout(() => toast.classList.add('hidden'), 300);
  }, 2000);
}

// Auto-fill from URL ?code= param
const params = new URLSearchParams(window.location.search);
const preCode = params.get('code');
if (preCode && /^\d{6,12}$/.test(preCode)) {
  input.value = preCode;
  generateQR();
}
