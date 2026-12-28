/*
  WiFiniMikay hotspot settings - the ONLY file you need to edit for this portal.
  Upload it to the router at:  hotspot/assets/js/config.js
  (login.html and status.html both read their settings from here.)
*/
var WFM_CONFIG = {

  // ---- Cloud (your dashboard) ----
  apiUrl: "https://wifinimikay.org/vendo_api",   // address of the cloud API
  portalKey: "WFMP_3C76586ACAEC",                    // PUBLIC portal key (starts with WFMP_) from Dashboard > Tenants.
  // Never put the private API key here: everyone who opens the page can read this file.

  // ---- Vendo (NodeMCU) ----
  vendoIp: "10.0.0.254",                          // IP address of the NodeMCU on the hotspot network

  // ---- Timing ----
  slotSeconds: 15,      // how long the customer has to insert a coin (the countdown)
  startTimeoutMs: 12000,   // how long to wait for the vendo to open the coin slot
  timeFetchTimeoutMs: 8000,  // how long to wait when reading the saved time from the vendo
  pollMs: 300,     // how often the page asks the vendo "was the coin added?"
  statusCheckMs: 10000,   // how often the login page re-checks the customer's status

  // ---- Sounds ---- (0 = off, 0.5 = half, 1 = full)
  musicVolume: 0.6,     // music while the customer inserts coins
  coinVolume: 1,        // short sound for every coin
  musicFile: "assets/music/insertcoinbg.mp3",
  coinSoundFile: "assets/music/coin-received.mp3"
};

// Older pages looked for this list; kept so nothing else breaks.
var multiVendoAddresses = [{ vendoIp: WFM_CONFIG.vendoIp }];
