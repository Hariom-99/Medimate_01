document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('checker-form');
    const resultContainer = document.getElementById('result-container');
    const resultText = document.getElementById('result-text');
    const loadingSpinner = document.getElementById('loading-spinner');

    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent the default form submission

        const medicineName = document.getElementById('medicine-name').value;
        const allergenName = document.getElementById('allergen-name').value;

        // Display loading spinner and clear previous results
        resultContainer.style.display = 'none';
        loadingSpinner.style.display = 'block';

        try {
            const response = await fetch('http://localhost:3000/check-compatibility', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ medicine: medicineName, allergen: allergenName })
            });

            const data = await response.json();

            // Update the UI with the result
            loadingSpinner.style.display = 'none';
            resultContainer.style.display = 'block';

            // 🔹 Build main status line
            let messageHtml = `<b>SAFE/NOT SAFE:</b> ${data.safe_status}`;

            // 🔹 Ensure alternatives is always an array
            const alternatives = Array.isArray(data.indian_alternatives) ? data.indian_alternatives : [];

            if (alternatives.length > 0) {
                messageHtml += `<br><b>Indian Alternatives:</b><ul>`;
                alternatives.forEach(alt => {
                    messageHtml += `<li>${alt}</li>`;
                });
                messageHtml += `</ul>`;
            } else {
                messageHtml += `<br><b>Indian Alternatives:</b> None`;
            }

            // 🔹 Apply styling and correct message based on safe/not-safe/unknown
            if (data.status === 'safe') {
                resultText.innerHTML = `✅ ${messageHtml}`;
                resultContainer.style.borderColor = '#4CAF50';
                resultContainer.style.color = '#4CAF50';
            } else if (data.status === 'not-safe') {
                resultText.innerHTML = `❌ ${messageHtml}`;
                resultContainer.style.borderColor = '#F44336';
                resultContainer.style.color = '#F44336';
            } else {
                resultText.innerHTML = `⚠️ ${messageHtml}`;
                resultContainer.style.borderColor = '#FFC107';
                resultContainer.style.color = '#FFC107';
            }

        } catch (error) {
            loadingSpinner.style.display = 'none';
            resultContainer.style.display = 'block';
            resultText.textContent = 'An error occurred. Please try again.';
            resultContainer.style.borderColor = '#ccc';
            resultContainer.style.color = '#333';
            console.error('Fetch error:', error);
        }
    });
});
