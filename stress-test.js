const axios = require('axios');

// CONFIGURATION
const API_URL = 'http://localhost:4000/reservations/reserve-ticket';
const EVENT_ID = 'c8283b2c-63af-4356-ab3b-0b9fa32c9346'; // 👈 Make sure this matches your Redis Key
const TOTAL_REQUESTS = 20;
const REAL_USER_ID = '0b3e4962-f041-4be2-a69b-cf8eea87567f';

async function runTest() {
    console.log(`🚀 Starting Stress Test: ${TOTAL_REQUESTS} users fighting for tickets...`);

    // 1. Create an array of Promises (The Shotgun Blast 💥)
    const requests = [];

    for (let i = 0; i < TOTAL_REQUESTS; i++) {
        const userId = REAL_USER_ID; // specific unique ID for each request

        // We push the PROMISE, we don't await it yet!
        requests.push(
            axios.post(`${API_URL}/${EVENT_ID}`, { userId })
                .then(res => ({ status: 'success', userId, data: res.data }))
                .catch(err => ({ status: 'fail', userId, error: err.response?.data || err.message }))
        );
    }

    // 2. Fire them all at the EXACT same time
    console.log('🔥 Firing requests...');
    const start = Date.now();
    const results = await Promise.all(requests);
    const end = Date.now();

    // 3. Analyze Results
    const successes = results.filter(r => r.status === 'success');
    const failures = results.filter(r => r.status === 'fail');

    console.log('\n📊 RESULTS:');
    console.log(`-----------------------------`);
    console.log(`✅ Successful Orders: ${successes.length}`);
    console.log(`❌ Failed Orders:     ${failures.length}`);
    console.log(`⏱️ Total Time:        ${end - start}ms`);
    console.log(`-----------------------------`);

    if (successes.length > 5) {
        console.error(`💀 CRITICAL FAILURE: We oversold! (Stock was 5, Sold ${successes.length})`);
    } else if (successes.length === 5) {
        console.log(`🏆 SUCCESS: Perfect stock management.`);
    } else {
        console.log(`⚠️ Odd Result: We sold less than 5? (Maybe Redis stock wasn't set to 5?)`);
    }
}

runTest();