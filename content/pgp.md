+++
title = ""
description = "A client-side utility to encrypt messages for Vasilios Syrakis using his public PGP key, or verify digital signatures sent by him."
+++

<script src="https://cdn.jsdelivr.net/npm/openpgp@5.11.2/dist/openpgp.min.js" defer></script>

### Need to send me something confidential?

You can use this utility to encrypt your message. Your input is not handled by
any server and is processed purely in the browser.

You can also ask me to send or resend a communication with a signature if you
need to verify that something you've received is really from me and not some
imposter.

This utility runs entirely client-side in your browser using
[OpenPGP.js](https://openpgpjs.org/). It allows you to encrypt messages using
my public key before sending them, or verify that a signed message actually
originated from me.

<div class="pgp-container">

  <div class="pgp-card">
    <div class="pgp-tabs">
      <button class="pgp-tab-btn active" data-tab="encrypt-panel">
        Encrypt Message
      </button>
      <button class="pgp-tab-btn" data-tab="verify-panel">
        Verify Signature
      </button>
    </div>
    <div id="encrypt-panel" class="pgp-panel active">
      <div class="pgp-input-group">
        <label for="plaintext">Message to Encrypt</label>
        <textarea
          id="plaintext"
          class="pgp-textarea"
          placeholder="Type your secret message here..."
        ></textarea>
      </div>
      <div class="pgp-button-row">
        <button id="encrypt-btn" class="pgp-btn">Encrypt</button>
      </div>
      <div id="encrypt-status" class="pgp-status"></div>
      <div class="pgp-input-group" style="margin-top: 0.5rem;">
        <label for="ciphertext">Encrypted Message</label>
        <textarea
          id="ciphertext"
          class="pgp-textarea"
          readonly
          placeholder="Encrypted output will appear here..."
        ></textarea>
      </div>
      <div class="pgp-button-row">
        <button id="copy-cipher-btn" class="pgp-btn pgp-btn-secondary">
          Copy to Clipboard
        </button>
      </div>
    </div>
    <div id="verify-panel" class="pgp-panel">
      <div class="pgp-input-group">
        <label for="signed-message">Signed PGP Cleartext</label>
        <textarea
          id="signed-message"
          class="pgp-textarea"
          placeholder="Paste the signed message block (e.g. starting with -----BEGIN PGP SIGNED MESSAGE-----) here..."
        ></textarea>
      </div>
      <div class="pgp-button-row">
        <button id="verify-btn" class="pgp-btn">Verify Signature</button>
      </div>
      <div id="verify-status" class="pgp-status"></div>
      <div class="pgp-input-group" style="margin-top: 0.5rem;">
        <label for="verified-text">Verified Message</label>
        <textarea
          id="verified-text"
          class="pgp-textarea"
          readonly
          placeholder="Verified text content will appear here..."
        ></textarea>
      </div>
      <div class="pgp-button-row">
        <button id="copy-verified-btn" class="pgp-btn pgp-btn-secondary">
          Copy Content
        </button>
      </div>
    </div>
  </div>

  ### My public key
  <div class="pgp-card">
    <div id="key-badge" class="pgp-key-badge">Loading PGP public key...</div>
    <div id="key-fingerprint">
      Fetching public key metadata...
    </div>
    <div id="key-status" class="pgp-status info" style="margin-top: 0.75rem;">
      Initializing Cryptographic modules...
    </div>
  </div>
  This key is used with the above tooling. Feel free to copy it if you want to use it locally.
</div>

<script>
document.addEventListener("DOMContentLoaded", () => {
  let publicKeyArmored = '';
  let publicKey = null;

  async function loadPublicKey() {
    const statusEl = document.getElementById('key-status');
    try {
      const res = await fetch('/key.txt');
      if (!res.ok) throw new Error('Failed to load key.txt');
      publicKeyArmored = await res.text();
      
      let attempts = 0;
      while (typeof openpgp === 'undefined' && attempts < 50) {
        await new Promise(resolve => setTimeout(resolve, 100));
        attempts++;
      }
      
      if (typeof openpgp === 'undefined') {
        throw new Error('OpenPGP library failed to load from CDN.');
      }
      
      publicKey = await openpgp.readKey({ armoredKey: publicKeyArmored });
      
      const fingerprint = publicKey.getFingerprint();
      const shortFingerprint = fingerprint.slice(-16).toUpperCase();
      document.getElementById('key-fingerprint').innerText = `Fingerprint:\n${fingerprint.match(/.{1,4}/g).join(' ')}\n0x${shortFingerprint}`;
      document.getElementById('key-badge').innerText = publicKeyArmored;
      statusEl.style.display = 'none';
    } catch (err) {
      console.error(err);
      statusEl.innerText = 'Error loading public PGP key: ' + err.message;
      statusEl.className = 'pgp-status error';
      statusEl.style.display = 'block';
    }
  }

  const tabBtns = document.querySelectorAll('.pgp-tab-btn');
  const panels = document.querySelectorAll('.pgp-panel');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach(b => b.classList.remove('active'));
      panels.forEach(p => p.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(target).classList.add('active');
    });
  });

  document.getElementById('encrypt-btn').addEventListener('click', async () => {
    const plaintext = document.getElementById('plaintext').value;
    const resultArea = document.getElementById('ciphertext');
    const statusEl = document.getElementById('encrypt-status');
    
    if (!plaintext.trim()) {
      statusEl.innerText = 'Please enter a message to encrypt.';
      statusEl.className = 'pgp-status error';
      statusEl.style.display = 'block';
      return;
    }
    
    if (!publicKey) {
      statusEl.innerText = 'PGP public key is not loaded yet.';
      statusEl.className = 'pgp-status error';
      statusEl.style.display = 'block';
      return;
    }
    
    statusEl.innerText = 'Encrypting message...';
    statusEl.className = 'pgp-status info';
    statusEl.style.display = 'block';
    
    try {
      const message = await openpgp.createMessage({ text: plaintext });
      const encrypted = await openpgp.encrypt({
        message,
        encryptionKeys: publicKey
      });
      
      resultArea.value = encrypted;
      statusEl.innerText = 'Message encrypted successfully!';
      statusEl.className = 'pgp-status success';
    } catch (err) {
      console.error(err);
      statusEl.innerText = `Encryption failed: ${err.message}`;
      statusEl.className = 'pgp-status error';
    }
  });

  document.getElementById('verify-btn').addEventListener('click', async () => {
    const signedMessage = document.getElementById('signed-message').value;
    const resultArea = document.getElementById('verified-text');
    const statusEl = document.getElementById('verify-status');
    
    if (!signedMessage.trim()) {
      statusEl.innerText = 'Please paste a signed PGP message.';
      statusEl.className = 'pgp-status error';
      statusEl.style.display = 'block';
      return;
    }
    
    if (!publicKey) {
      statusEl.innerText = 'PGP public key is not loaded yet.';
      statusEl.className = 'pgp-status error';
      statusEl.style.display = 'block';
      return;
    }
    
    statusEl.innerText = 'Verifying signature...';
    statusEl.className = 'pgp-status info';
    statusEl.style.display = 'block';
    
    try {
      let message;
      if (signedMessage.includes('-----BEGIN PGP SIGNED MESSAGE-----')) {
        message = await openpgp.readCleartextMessage({ cleartextMessage: signedMessage });
      } else {
        message = await openpgp.readMessage({ armoredMessage: signedMessage });
      }
      
      const verificationResult = await openpgp.verify({
        message,
        verificationKeys: publicKey
      });
      
      const { verified, keyID } = verificationResult.signatures[0];
      await verified;
      
      let verifiedContent = '';
      if (typeof message.getText === 'function') {
        verifiedContent = message.getText();
      } else if (verificationResult.data) {
        verifiedContent = verificationResult.data;
      }
      
      resultArea.value = verifiedContent;
      statusEl.innerText = `Signature verified successfully! Signed by Key ID: 0x${keyID.toHex().toUpperCase()}`;
      statusEl.className = 'pgp-status success';
    } catch (err) {
      console.error(err);
      statusEl.innerText = `Verification failed: ${err.message}`;
      statusEl.className = 'pgp-status error';
      resultArea.value = '';
    }
  });

  function setupCopy(btnId, textareaId, statusId) {
    document.getElementById(btnId).addEventListener('click', () => {
      const textarea = document.getElementById(textareaId);
      const text = textarea.value;
      const statusEl = document.getElementById(statusId);
      if (!text.trim()) return;
      
      navigator.clipboard.writeText(text).then(() => {
        const originalText = statusEl.innerText;
        const originalClass = statusEl.className;
        const originalDisplay = statusEl.style.display;
        
        statusEl.innerText = 'Copied to clipboard!';
        statusEl.className = 'pgp-status success';
        statusEl.style.display = 'block';
        
        setTimeout(() => {
          statusEl.innerText = originalText;
          statusEl.className = originalClass;
          statusEl.style.display = originalDisplay;
        }, 2000);
      });
    });
  }

  setupCopy('copy-cipher-btn', 'ciphertext', 'encrypt-status');
  setupCopy('copy-verified-btn', 'verified-text', 'verify-status');

  loadPublicKey();
});
</script>
