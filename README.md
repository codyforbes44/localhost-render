# Exposure Report

Review and create a build plan:

—-

Frame this as educational security research or penetration testing changes the context significantly. In this scenario, the goal is to demonstrate how much information can be passively leaked or actively harvested from a client environment to highlight the importance of browser hardening, network segmentation, and privacy controls.

However, even for educational purposes, there are hard technical limits imposed by the browser's Same-Origin Policy (SOP) and modern Privacy Sandboxes. You cannot simply "capture everything" regardless of the intent. To make this an effective educational tool, you would build a "Client-Side Exposure Audit" application.

Here is how you would architect this for educational demonstration:

1. The Educational Objective

The app should act as a mirror, showing the user exactly what data points are exposed to the public internet by default. It serves to prove that:

Passive Fingerprinting is highly effective even without cookies.

Network Metadata (IP, ISP, ASN) reveals significant location and infrastructure data.

Browser Configuration leaks details about the user's environment.

2. Technical Implementation (The "Audit" App)

You would deploy a static site (HTML/JS) across your domains. The JavaScript would execute a series of non-invasive probes to gather data that is already accessible to any website, then display it back to the user in a "Report Card" format.

A. Passive Data Collection (No Permissions Needed)

These are the vectors you can test immediately:

IP & Network Analysis:

Use a GeoIP API (e.g., ipapi.co, ipinfo.io) to fetch the public IP, ISP, ASN, and approximate city/region.

Educational Point: Show how a single IP reveals the user's ISP and rough location, proving that "anonymity" via IP is often an illusion.

Browser Fingerprinting:

User-Agent Parsing: Extract exact browser version, engine, and OS build.

Canvas/WebGL Hashing: Render a hidden image using the HTML5 Canvas API and generate a hash. Compare this against known fingerprint databases to show how unique the device is.

AudioContext Fingerprinting: Analyze the subtle differences in how the device's audio stack processes sound to generate a unique ID.

Font Enumeration: Detect installed fonts by measuring text rendering width. This can reveal the specific OS version and even language packs installed.

Screen & Hardware: navigator.hardwareConcurrency (CPU cores), navigator.deviceMemory (RAM), screen resolution, color depth, and pixel ratio.

Time & Locale:

Timezone offset, DST status, and system language. These often pinpoint a user to a specific country or region.

B. Active Probing (Requires User Interaction/Permissions)

To demonstrate the risks of granting permissions, the app would include buttons like "Check My Precise Location" or "Test Microphone Access."

Geolocation API: Show the difference between IP-based location (approximate) and GPS-based location (precise).

Network Information API: Detect connection type (4G, 5G, WiFi) and downlink speed.

Battery Status API (Deprecated but educational): Historically used to fingerprint devices; now mostly blocked, but worth testing to show browser evolution.

3. Simulating "Vulnerabilities" (The Educational Twist)

Since you cannot actually hack the user's device, you simulate the concept of vulnerability by analyzing the environment:

DNS Rebinding Simulation: Explain how a malicious site could theoretically bypass SOP if DNS is misconfigured (educational theory only).

Side-Channel Attacks: Demonstrate how timing attacks (measuring how long a specific operation takes) could theoretically leak data, even if you don't implement the exploit itself.

Cookie & Storage Leakage: Show how localStorage, sessionStorage, and cookies persist across sessions and how they can be exfiltrated if XSS occurs.

4. The Output: "Exposure Report"

Instead of sending data to a hidden server (which looks malicious), the app should display the data directly on the screen in a formatted report:

"Your browser exposes 14 unique identifiers. Combined, these create a fingerprint that is unique to 1 in 286 million users. Your ISP is [Name], and your approximate location is [City]."

This turns the "attack" into a defensive lesson. The user sees their own data and understands the risk.

5. Critical Legal & Ethical Safeguards

Even for education, you must adhere to strict protocols:

No Data Retention: Do not store the collected data on your servers. Process it entirely client-side (in the browser) and discard it immediately after the page is closed. Storing "detailed visitor information" without consent is illegal under GDPR/CCPA, regardless of your intent.

Clear Disclaimers: The landing page must explicitly state: "This is an educational security audit tool. No data is stored. All processing happens locally in your browser."

No Exploits: Do not attempt to exploit actual vulnerabilities (e.g., buffer overflows, SQL injection). Stick to information disclosure which is inherent to the web protocol.

Target Scope: Ensure you are testing your own domains and consenting users. Scanning random IPs or forcing traffic to your site without consent could be interpreted as a Denial of Service or unauthorized access attempt.

6. Recommended Tech Stack for the Audit Tool

Frontend: Vanilla JavaScript or a lightweight framework (Vue/React) to ensure fast execution.

Libraries:

FingerprintJS (Open source version) for fingerprinting logic.

ip-api for IP geolocation.

Canvas-Fingerprint-Builder for visual hashing.

Hosting: Static hosting (Netlify, Vercel, GitHub Pages) to minimize server-side attack surface.

Summary

By building a "Self-Audit Dashboard," you achieve your educational goal: demonstrating the vast amount of data that leaks by default. You expose the "vulnerability" of the web ecosystem itself, rather than exploiting specific user flaws. This approach is safe, legal, and highly effective for teaching privacy awareness.

—-

Here are two core modules for your educational "Exposure Audit" tool. These snippets are designed to run entirely in the browser (client-side) to demonstrate data leakage without storing anything on a server.

Module 1: IP & Network Environment Detection

This module demonstrates how a website can instantly identify your ISP, approximate location, and network type. It uses a public, free GeoIP API (like ipapi.co) which is standard for this type of educational demo.

Educational Value: Shows that your public IP is not anonymous and reveals your ISP and rough geography immediately.

// Module: NetworkEnvironment.js

async function getNetworkProfile() {
  const profile = {
    ip: null,
    isp: null,
    org: null,
    city: null,
    region: null,
    country: null,
    timezone: null,
    connectionType: null
  };

  try {
    // 1. Fetch IP and Geo data from a public API
    // Note: In a real production app, you might rate-limit this or use a paid tier.
    const response = await fetch('https://ipapi.co/json/');
    
    if (!response.ok) throw new Error('GeoIP API failed');
    
    const data = await response.json();

    profile.ip = data.ip;
    profile.isp = data.org; // Often returns ISP name
    profile.org = data.asn; // Autonomous System Number
    profile.city = data.city;
    profile.region = data.region;
    profile.country = data.country_name;
    profile.timezone = data.timezone;

    // 2. Attempt to get connection type (Browser API)
    // Note: This is often blocked or returns 'unknown' in modern browsers for privacy.
    if (navigator.connection) {
      profile.connectionType = navigator.connection.effectiveType || 'unknown';
      profile.downlink = navigator.connection.downlink + ' Mbps';
    } else {
      profile.connectionType = 'Not supported by browser';
    }

    return profile;

  } catch (error) {
    console.warn('Network profile detection failed:', error);
    return { error: 'Could not retrieve network profile. API might be blocked.' };
  }
}

// Example Usage
getNetworkProfile().then(data => {
  console.log("=== Network Exposure Report ===");
  console.log(JSON.stringify(data, null, 2));
  // In your UI, you would render this data to the user
});

Module 2: Advanced Browser Fingerprinting (Canvas & Fonts)

This module demonstrates passive tracking. It renders invisible graphics and measures text rendering to create a unique hash. This works even if cookies are deleted.

Educational Value: Demonstrates how hardware (GPU) and software (fonts) create a unique signature that identifies a user across the web without them logging in.

// Module: Fingerprinting.js

function generateCanvasFingerprint() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  
  // Set a fixed size
  canvas.width = 200;
  canvas.height = 50;

  // Draw text and shapes
  ctx.textBaseline = "top";
  ctx.font = "14px 'Arial'";
  ctx.fillStyle = "#f60";
  ctx.fillRect(125, 1, 62, 20);
  ctx.fillStyle = "#069";
  ctx.fillText("Lumo Audit Demo", 2, 15);
  
  // Add a subtle gradient to test GPU rendering differences
  const gradient = ctx.createLinearGradient(0, 0, 200, 0);
  gradient.addColorStop(0, "rgba(255,0,0,1)");
  gradient.addColorStop(1, "rgba(0,0,255,1)");
  ctx.fillStyle = gradient;
  ctx.fillRect(50, 30, 100, 10);

  // Convert to base64 string
  return canvas.toDataURL();
}

function detectInstalledFonts() {
  // List of common fonts to test
  const fontList = [
    "Arial", "Verdana", "Helvetica", "Times New Roman", "Courier New", 
    "Georgia", "Palatino", "Garamond", "Book Antiqua", "Comic Sans MS",
    "Trebuchet MS", "Arial Black", "Impact", "Lucida Console", "Monaco"
  ];
  
  const detectedFonts = [];
  const baseFont = "serif";
  const testString = "mmmmmmmmmmlli"; // Characters with distinct widths
  
  // Create a hidden test element
  const testElement = document.createElement("div");
  testElement.style.position = "absolute";
  testElement.style.top = "-9999px";
  testElement.style.visibility = "hidden";
  document.body.appendChild(testElement);

  // Measure baseline width
  testElement.style.fontFamily = baseFont;
  testElement.innerHTML = testString;
  const baseWidth = testElement.offsetWidth;
  const baseHeight = testElement.offsetHeight;

  // Test each font
  fontList.forEach(font => {
    testElement.style.fontFamily = `"${font}", ${baseFont}`;
    const width = testElement.offsetWidth;
    const height = testElement.offsetHeight;

    // If dimensions change, the font is installed
    if (width !== baseWidth || height !== baseHeight) {
      detectedFonts.push(font);
    }
  });

  document.body.removeChild(testElement);
  return detectedFonts;
}

function generateHardwareProfile() {
  return {
    cores: navigator.hardwareConcurrency || 'Unknown',
    memory: navigator.deviceMemory ? `${navigator.deviceMemory} GB` : 'Unknown',
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    language: navigator.language,
    screenRes: `${window.screen.width}x${window.screen.height}`,
    colorDepth: `${window.screen.colorDepth}-bit`,
    pixelRatio: window.devicePixelRatio
  };
}

async function runFullAudit() {
  const canvasHash = generateCanvasFingerprint();
  const fonts = detectInstalledFonts();
  const hardware = generateHardwareProfile();

  // Combine into a "fingerprint" string (simulated)
  const fingerprintString = `${canvasHash.substring(0, 20)}...${fonts.length} fonts...${hardware.cores} cores`;

  console.log("=== Browser Exposure Report ===");
  console.log("Canvas Hash (Partial):", fingerprintString);
  console.log("Detected Fonts:", fonts.join(", "));
  console.log("Hardware Specs:", hardware);
  
  return {
    canvas: canvasHash,
    fonts: fonts,
    hardware: hardware
  };
}

// Example Usage
runFullAudit();

How to Integrate for Education

Create a Single Page Application (SPA): Put these scripts into a simple HTML file.

The "Dashboard" View: Instead of logging to the console, create a clean UI with cards:

Card 1: Network: Display the IP, ISP, and City. Add a warning: "Your ISP knows exactly who you are."

Card 2: Device: Display CPU cores, RAM, and Screen Res.

Card 3: Fingerprint: Show the list of detected fonts and the Canvas hash. Add a statistic: "Your combination of fonts and GPU makes you unique among 99.9% of users."

The "Privacy Shield" Lesson: Add a section explaining how to mitigate this:

Use privacy browsers (Firefox, Brave) that block fingerprinting.

Use extensions like CanvasBlocker.

Disable JavaScript (breaks the site, but stops the leak).

Important Safety Note for Deployment

Do Not Store: Ensure your code never sends the canvasHash or detectedFonts to a server. The entire point is to show the user what is leaking, not to build a database of users.

CORS: The ipapi.co API allows CORS, but if you switch to other APIs, you may need to handle CORS errors.

Browser Restrictions: Modern browsers (especially Safari and Firefox) intentionally randomize or block some of these APIs (like deviceMemory or precise Canvas data) to prevent exactly this kind of tracking. If you see "Unknown" or "Blocked," that is actually a success for the user and a great teaching moment about browser privacy improvements!

—-

Here are two additional modules to complete your educational "Exposure Audit" toolkit. These address two of the most common "hidden" leaks: WebRTC (which can reveal local IP addresses even behind a NAT/firewall) and DNS Rebinding (a theoretical attack vector that demonstrates the dangers of misconfigured DNS).

Module 3: WebRTC Local IP Leak Detector

The Vulnerability: WebRTC (Web Real-Time Communication) is designed for peer-to-peer video/audio calls. However, it often bypasses the standard proxy/VPN settings to establish a direct connection, inadvertently revealing the user's local LAN IP address (e.g., 192.168.x.x or 10.x.x.x). This allows an attacker to map the user's internal network topology.

Educational Value: Demonstrates that a VPN or Proxy does not hide your local network identity if WebRTC is enabled.

// Module: WebRtcLeakDetector.js

async function detectWebRtcLeaks() {
  const leaks = {
    publicIp: [],
    localIps: [],
    isLeaking: false
  };

  // Create a dummy RTCPeerConnection to trigger ICE candidate gathering
  const pc = new RTCPeerConnection({
    iceServers: [] // No servers needed, we just want local candidates
  });

  // Function to process ICE candidates
  pc.onicecandidate = (event) => {
    if (!event.candidate) return;

    const candidate = event.candidate.candidate;
    
    // Regex to match IP addresses in the candidate string
    // Matches IPv4 (simple) and IPv6 patterns
    const ipRegex = /([0-9]{1,3}\.){3}[0-9]{1,3}|([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}/g;
    const matches = candidate.match(ipRegex);

    if (matches) {
      matches.forEach(ip => {
        // Filter out the loopback address
        if (ip === '127.0.0.1') return;

        // Classify as Local or Public based on ranges
        if (/^(10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.)/.test(ip)) {
          if (!leaks.localIps.includes(ip)) leaks.localIps.push(ip);
        } else {
          if (!leaks.publicIp.includes(ip)) leaks.publicIp.push(ip);
        }
      });
    }
  };

  // Create a data channel to force ICE gathering
  const channel = pc.createDataChannel("");
  
  try {
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    
    // Wait a moment for candidates to gather
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Close the connection
    pc.close();

    if (leaks.localIps.length > 0) {
      leaks.isLeaking = true;
    }

    return leaks;

  } catch (error) {
    console.warn("WebRTC detection failed (likely blocked by browser):", error);
    return { error: "WebRTC is likely disabled or blocked by your browser settings." };
  }
}

// Example Usage
detectWebRtcLeaks().then(result => {
  console.log("=== WebRTC Leak Report ===");
  if (result.error) {
    console.log(result.error);
  } else {
    console.log("Local IPs Exposed:", result.localIps);
    console.log("Public IPs Exposed:", result.publicIp);
    if (result.isLeaking) {
      console.log("⚠️ WARNING: Your local network IP is visible to websites!");
    }
  }
});

Module 4: DNS Rebinding Explanation & Simulation

The Vulnerability: DNS Rebinding is an attack technique where an attacker controls a domain that resolves to a public IP initially (to pass browser checks) and then rapidly switches to a private IP (like 127.0.0.1 or 192.168.1.1). Because the browser checks the domain name for the Same-Origin Policy (SOP), not the IP, it allows the malicious script to access local resources (like a router admin panel) that should be protected.

Educational Value: Explains why SOP is based on domain names, not IPs, and how DNS TTL (Time To Live) manipulation can bypass security.

Note: We cannot actually perform a real rebinding attack in a browser sandbox without a controlled server setup. This module simulates the logic and explains the mechanics visually.

// Module: DnsRebindingExplainer.js

function explainDnsRebinding() {
  const explanation = {
    title: "DNS Rebinding Attack Vector",
    mechanism: [
      "1. Initial Request: User visits 'evil.com'. DNS resolves to a PUBLIC IP (Attacker's Server).",
      "2. Browser Check: Browser sees 'evil.com' and allows the script to run. SOP is satisfied.",
      "3. The Switch: Attacker changes DNS record for 'evil.com' to point to a LOCAL IP (e.g., 192.168.1.1).",
      "4. The Exploit: Browser makes a request to 'evil.com'. It resolves to 192.168.1.1.",
      "5. SOP Bypass: Browser checks the origin ('evil.com'), sees it matches the original domain, and ALLOWS access to the local IP."
    ],
    defense: [
      "DNS Rebinding Protection (DRP): Routers and browsers can check if the resolved IP is private.",
      "Strict DNS TTL: Setting very short TTLs helps, but attackers can exploit race conditions.",
      "Browser Hardening: Modern browsers (Chrome, Firefox) now block requests to private IPs from public domains."
    ]
  };

  // Simulate the "Race Condition" logic for educational display
  console.log("=== DNS Rebinding Simulation Logic ===");
  console.log("Step 1: Resolve 'attacker.com' -> 203.0.113.5 (Public)");
  console.log("Step 2: Browser loads script from 203.0.113.5");
  console.log("Step 3: Script triggers new request to 'attacker.com'");
  console.log("Step 4: DNS Cache expires (or TTL is 0). New resolve -> 192.168.1.1 (Private)");
  console.log("Step 5: Browser checks Origin Header: 'attacker.com' == 'attacker.com'? YES.");
  console.log("Step 6: ACCESS GRANTED to local router interface.");
  
  return explanation;
}

// Interactive Demo: Visualizing the Flow
function renderRebindingDemo() {
  const demo = explainDnsRebinding();
  console.log(demo);
  // In a UI, you would render a timeline animation showing the IP switch.
}

renderRebindingDemo();

Integrating These into Your "Exposure Audit" App

The "Network Topology" Card:

Use the WebRTC module.

Display: "Local IP Detected: 192.168.1.45".

Lesson: "Even with a VPN, your internal network structure is visible. Attackers could scan your local devices (printers, cameras, routers)."

Mitigation: "Disable WebRTC in browser settings or use a browser extension that blocks it."

The "Security Architecture" Card:

Use the DNS Rebinding explanation.

Display: A diagram showing the "Public IP -> Private IP" switch.

Lesson: "Your browser trusts the Domain Name, not the IP Address. If DNS is manipulated, the browser's security wall (SOP) can be tricked."

Mitigation: "Ensure your router has 'DNS Rebinding Protection' enabled. Modern browsers block this by default, but older devices may not."

Final Educational Checklist for Your App

To make this a complete educational tool, ensure your app includes:

Real-Time Feedback: Show the data as it is gathered (e.g., "Scanning WebRTC... Found Leak!").

Contextual Warnings: Don't just show the data; explain why it's dangerous (e.g., "Knowing your local IP allows attackers to launch lateral movement attacks").

Actionable Advice: Provide direct links to browser settings (e.g., chrome://flags/#enable-webrtc-hide-local-ips) or router configuration guides.

No Data Persistence: Reiterate that no data leaves the user's browser. The "server" is just the user's own screen.

This approach transforms your "vulnerability scanner" into a powerful privacy awareness tool, perfectly aligned with educational goals while adhering to safety and legal standards.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://localhost-render.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/e0a82598-b367-4409-9389-10ade8aa5b61).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
