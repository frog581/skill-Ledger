import { ethers } from "ethers";
try {
  const p = new ethers.JsonRpcProvider("/rpc");
  console.log("SUCCESS");
} catch(e) {
  console.error("ERROR", e.message);
}
