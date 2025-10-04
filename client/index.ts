import axios from "axios";
import { ProxyAgent } from "proxy-agent";

const PROXY_URL = process.env.PROXY_URL || "";
const TARGET_URL = process.env.TARGET_URL || "https://api.ipify.org?format=json";

async function testConnection(proxyUrl: string, targetUrl: string): Promise<boolean> {
  console.log(`\n→ Testing proxy: ${proxyUrl}`);
  console.log(`→ Target URL: ${targetUrl}`);
  
  try {
    const agent = new ProxyAgent(proxyUrl);
    
    const response = await axios.get(targetUrl, {
      httpAgent: agent as any,
      httpsAgent: agent as any,
      timeout: 30000,
      proxy: false, // Disable axios built-in proxy to use our agent
      validateStatus: (status: number) => {
        console.log(`   Received status: ${status}`);
        return status < 500; // Accept 4xx as valid responses
      }
    });

    console.log(`✅ Success! Status: ${response.status}`);
    console.log(`📍 Response:`, response.data);
    
    if (response.headers) {
      console.log(`📋 Headers:`, {
        'content-type': response.headers['content-type'],
        'content-length': response.headers['content-length'],
        'server': response.headers['server']
      });
    }
    
    return true;
  } catch (error: any) {
    console.log(`❌ Failed:`, error.message);
    
    if (error.response) {
      console.log(`   Status: ${error.response.status}`);
      console.log(`   Data:`, error.response.data);
    } else if (error.code) {
      console.log(`   Code: ${error.code}`);
    }
    
    return false;
  }
}

async function main() {
  console.log("🚀 Starting Proxy Test Client");
  
  if (!PROXY_URL) {
    console.error("❌ Missing PROXY_URL environment variable");
    process.exit(1);
  }

  // Test the configured proxy
  const success = await testConnection(PROXY_URL, TARGET_URL);
  
  // Also test a simple HTTP endpoint
  if (success) {
    await testConnection(PROXY_URL, "http://httpbin.org/ip");
  }
  
  console.log("\n🏁 Test completed");
  process.exit(success ? 0 : 1);
}

// Handle unhandled promises
process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

main().catch((error: any) => {
  console.error("💥 Fatal error:", error);
  process.exit(1);
});
