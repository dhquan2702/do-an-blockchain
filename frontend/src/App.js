import { useState, useEffect } from "react";
import { ethers } from "ethers";
import "./App.css";
import { CONTRACT_ADDRESS } from "./contract-address";

const ABI = [
  "function deposit() public payable",
  "function withdraw(uint256 amount) public",
  "function transfer(address to, uint256 amount) public",
  "function getBalance() public view returns (uint256)",
];

export default function App() {
  const [account, setAccount] = useState("");
  const [contractBalance, setContractBalance] = useState("0");
  const [walletBalance, setWalletBalance] = useState("0");
  const [amount, setAmount] = useState("");
  const [toAddress, setToAddress] = useState("");
  const [status, setStatus] = useState({ msg: "", type: "" });
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("deposit");
  const [txHistory, setTxHistory] = useState([]);
  const [network, setNetwork] = useState("");

  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", (accounts) => {
        if (accounts.length > 0) setAccount(accounts[0]);
        else setAccount("");
      });
    }
  }, []);

  const connectWallet = async () => {
    try {
      if (!window.ethereum) { alert("Vui lòng cài MetaMask!"); return; }
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      const provider = new ethers.BrowserProvider(window.ethereum);
      const net = await provider.getNetwork();
      setNetwork(net.name === "unknown" ? "Hardhat Local" : net.name);
      setAccount(accounts[0]);
      await refreshBalances(accounts[0]);
      setStatus({ msg: "Kết nối ví thành công!", type: "success" });
    } catch (err) {
      setStatus({ msg: "Lỗi: " + err.message, type: "error" });
    }
  };

  const getContract = async () => {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);
  };

  const refreshBalances = async (acc) => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const walBal = await provider.getBalance(acc || account);
      setWalletBalance(parseFloat(ethers.formatEther(walBal)).toFixed(4));
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, provider);
      const conBal = await contract.getBalance.call({ from: acc || account });
      setContractBalance(ethers.formatEther(conBal));
    } catch (err) {}
  };

  const addTx = (type, amount, status) => {
    const tx = {
      type,
      amount,
      status,
      time: new Date().toLocaleTimeString("vi-VN"),
      id: Date.now(),
    };
    setTxHistory(prev => [tx, ...prev].slice(0, 5));
  };

  const deposit = async () => {
    try {
      setLoading(true);
      setStatus({ msg: "Đang xử lý giao dịch...", type: "loading" });
      const contract = await getContract();
      const clean = amount.replace(",", ".");
      const tx = await contract.deposit({ value: ethers.parseEther(clean) });
      await tx.wait();
      addTx("Nạp tiền", clean, "success");
      setStatus({ msg: `✓ Nạp ${clean} ETH thành công!`, type: "success" });
      setAmount("");
      await refreshBalances();
    } catch (err) {
      setStatus({ msg: "Lỗi: " + err.message, type: "error" });
    } finally { setLoading(false); }
  };

  const withdraw = async () => {
    try {
      setLoading(true);
      setStatus({ msg: "Đang xử lý giao dịch...", type: "loading" });
      const contract = await getContract();
      const clean = amount.replace(",", ".");
      const tx = await contract.withdraw(ethers.parseEther(clean));
      await tx.wait();
      addTx("Rút tiền", clean, "success");
      setStatus({ msg: `✓ Rút ${clean} ETH thành công!`, type: "success" });
      setAmount("");
      await refreshBalances();
    } catch (err) {
      setStatus({ msg: "Lỗi: " + err.message, type: "error" });
    } finally { setLoading(false); }
  };

  const transfer = async () => {
    try {
      setLoading(true);
      setStatus({ msg: "Đang xử lý giao dịch...", type: "loading" });
      const contract = await getContract();
      const clean = amount.replace(",", ".");
      const tx = await contract.transfer(toAddress, ethers.parseEther(clean));
      await tx.wait();
      addTx("Chuyển khoản", clean, "success");
      setStatus({ msg: `✓ Chuyển ${clean} ETH thành công!`, type: "success" });
      setAmount("");
      setToAddress("");
      await refreshBalances();
    } catch (err) {
      setStatus({ msg: "Lỗi: " + err.message, type: "error" });
    } finally { setLoading(false); }
  };

  const short = (addr) => addr ? addr.slice(0, 6) + "..." + addr.slice(-4) : "";

  const txIcon = (type) => type === "Nạp tiền" ? "↓" : type === "Rút tiền" ? "↑" : "→";
  const txColor = (type) => type === "Nạp tiền" ? "#22c55e" : "#f97316";

  return (
    <div className="app">
      {/* Background */}
      <div className="bg-grid"></div>
      <div className="bg-glow"></div>

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">
          <div className="nav-logo">⬡</div>
          <span className="nav-title">KzCryptoWallet</span>
          {network && <span className="network-badge">{network}</span>}
        </div>
        {account ? (
  <div className="nav-right">
    <div className="wallet-badge">
      <span className="wallet-dot"></span>
      <span>{short(account)}</span>
    </div>
    <button className="btn-refresh" onClick={() => refreshBalances()}>↻</button>
    <button className="btn-disconnect" onClick={() => {
      setAccount("");
      setContractBalance("0");
      setWalletBalance("0");
      setTxHistory([]);
      setNetwork("");
      setStatus({ msg: "", type: "" });
    }}>
      Ngắt kết nối
    </button>
    
  </div>
) : (
  <button className="btn-connect" onClick={connectWallet}>Kết nối ví</button>
)}
      </nav>

      {!account ? (
        /* Hero */
        <div className="hero">
          <div className="hero-left">
            <div className="hero-tag">⬡ Blockchain · Ethereum · Web3</div>
            <h1 className="hero-title">
              Quản lý tài sản<br />
              <span className="hero-accent">crypto</span> của bạn
            </h1>
            <p className="hero-sub">Nạp, rút và chuyển ETH an toàn, minh bạch trên nền tảng Blockchain phi tập trung.</p>
            <div className="hero-stats">
              <div className="stat"><div className="stat-val">100%</div><div className="stat-label">Phi tập trung</div></div>
              <div className="stat-divider"></div>
              <div className="stat"><div className="stat-val">0%</div><div className="stat-label">Phí nền tảng</div></div>
              <div className="stat-divider"></div>
              <div className="stat"><div className="stat-val">24/7</div><div className="stat-label">Hoạt động</div></div>
            </div>
            <button className="btn-hero" onClick={connectWallet}>
              <span>⬡</span> Kết nối MetaMask
            </button>
          </div>
          <div className="hero-right">
            <div className="floating-card">
              <div className="fc-label">Số dư ví</div>
              <div className="fc-amount">9,999.00 <span>ETH</span></div>
              <div className="fc-addr">0x7099...79c8</div>
              <div className="fc-actions">
                <div className="fc-action">↓ Nạp</div>
                <div className="fc-action">↑ Rút</div>
                <div className="fc-action">→ Chuyển</div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Dashboard */
        <div className="dashboard">
          {/* Balance Row */}
          <div className="balance-row">
            <div className="bal-card bal-wallet">
              <div className="bal-label">Số dư ví MetaMask</div>
              <div className="bal-num">{walletBalance}</div>
              <div className="bal-unit">ETH</div>
            </div>
            <div className="bal-card bal-contract">
              <div className="bal-label">Số dư trong hợp đồng</div>
              <div className="bal-num">{parseFloat(contractBalance).toFixed(4)}</div>
              <div className="bal-unit">ETH</div>
            </div>
          </div>

          {/* Main Row */}
          <div className="main-row">
            {/* Action Panel */}
            <div className="action-panel">
              <div className="tabs">
                {["deposit","withdraw","transfer"].map(t => (
                  <button key={t} className={`tab ${activeTab === t ? "active" : ""}`} onClick={() => { setActiveTab(t); setStatus({ msg: "", type: "" }); setAmount(""); }}>
                    {t === "deposit" ? "↓ Nạp tiền" : t === "withdraw" ? "↑ Rút tiền" : "→ Chuyển khoản"}
                  </button>
                ))}
              </div>

              <div className="panel-body">
                {activeTab === "transfer" && (
                  <div className="field">
                    <label>Địa chỉ người nhận</label>
                    <input type="text" placeholder="0x..." value={toAddress} onChange={e => setToAddress(e.target.value)} disabled={loading} />
                  </div>
                )}
                <div className="field">
                  <label>Số lượng ETH</label>
                  <div className="amount-wrap">
                    <input type="number" placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} disabled={loading} />
                    <span className="amount-unit">ETH</span>
                  </div>
                </div>
                <div className="presets">
                  {["0.01","0.05","0.1","0.5","1"].map(v => (
                    <button key={v} className={`preset ${amount === v ? "selected" : ""}`} onClick={() => setAmount(v)}>{v}</button>
                  ))}
                </div>
                <button className={`btn-submit ${loading ? "loading" : ""}`}
                  onClick={activeTab === "deposit" ? deposit : activeTab === "withdraw" ? withdraw : transfer}
                  disabled={loading}>
                  {loading ? <span className="spinner"></span> : null}
                  {loading ? "Đang xử lý..." : activeTab === "deposit" ? "Nạp tiền" : activeTab === "withdraw" ? "Rút tiền" : "Chuyển khoản"}
                </button>
                {status.msg && <div className={`status ${status.type}`}>{status.msg}</div>}
              </div>
            </div>

            {/* History Panel */}
            <div className="history-panel">
              <div className="history-header">Lịch sử giao dịch</div>
              {txHistory.length === 0 ? (
                <div className="history-empty">Chưa có giao dịch nào</div>
              ) : (
                txHistory.map(tx => (
                  <div key={tx.id} className="tx-item">
                    <div className="tx-icon" style={{ color: txColor(tx.type) }}>{txIcon(tx.type)}</div>
                    <div className="tx-info">
                      <div className="tx-type">{tx.type}</div>
                      <div className="tx-time">{tx.time}</div>
                    </div>
                    <div className="tx-amount" style={{ color: txColor(tx.type) }}>
                      {tx.type === "Nạp tiền" ? "+" : "-"}{tx.amount} ETH
                    </div>
                  </div>
                ))
              )}

              {/* Info Box */}
              <div className="info-box">
                <div className="info-title">⬡ Smart Contract</div>
                <div className="info-addr">{short(CONTRACT_ADDRESS)}</div>
                <div className="info-network">{network}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <span>⬡ KzCryptoWallet — Đồ án Blockchain</span>
        <span>Ethereum · Solidity · React · Hardhat</span>
        <span>⬡ Đinh Hồng Quân-HUBT</span>
      </footer>
    </div>
  );
}