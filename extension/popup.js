document.addEventListener('DOMContentLoaded', () => {
    const analyzeBtn = document.getElementById('analyze-btn');
    const loadingDiv = document.getElementById('loading');
    const resultDiv = document.getElementById('result');
    const errorDiv = document.getElementById('error');
    const initialState = document.getElementById('initial-state');

    analyzeBtn.addEventListener('click', async () => {
        // UI Update
        initialState.classList.add('hidden');
        resultDiv.classList.add('hidden');
        errorDiv.classList.add('hidden');
        loadingDiv.classList.remove('hidden');

        try {
            // Get current tab URL
            const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
            const url = tab.url;

            // Call Backend
            const response = await fetch('http://127.0.0.1:8000/analyze', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    input_text: url,
                    input_type: 'url'
                })
            });

            if (!response.ok) {
                throw new Error('Analysis failed. Is backend running?');
            }

            const data = await response.json();
            displayResult(data);

        } catch (err) {
            errorDiv.textContent = err.message;
            errorDiv.classList.remove('hidden');
            initialState.classList.remove('hidden');
        } finally {
            loadingDiv.classList.add('hidden');
        }
    });

    function displayResult(data) {
        resultDiv.classList.remove('hidden');

        // Claim
        document.getElementById('claim-text').textContent = data.extracted_claim;

        // Verdict
        const badge = document.getElementById('verdict-badge');
        badge.textContent = data.verdict;
        badge.className = 'badge'; // reset
        if (data.verdict === 'True') badge.classList.add('badge-success');
        else if (data.verdict === 'Misleading') badge.classList.add('badge-danger');
        else badge.classList.add('badge-warning');

        // Confidence
        const bar = document.getElementById('confidence-bar');
        bar.style.width = `${data.confidence_score}%`;
        bar.style.backgroundColor = data.confidence_score > 70 ? '#22c55e' :
            data.confidence_score > 40 ? '#eab308' : '#ef4444';

        // Explanation
        document.getElementById('short-expl').textContent = data.short_explanation;

        // Evidence
        const list = document.getElementById('evidence-list');
        list.innerHTML = '';

        if (data.evidence && data.evidence.length > 0) {
            data.evidence.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `
          <div style="font-weight: bold; margin-bottom: 2px;">${item.source}</div>
          ${item.url ? `<a href="${item.url}" target="_blank">View Source</a>` : ''}
        `;
                list.appendChild(li);
            });
        } else {
            list.innerHTML = '<li>No direct evidence found.</li>';
        }
    }
});
