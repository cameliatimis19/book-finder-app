// Selectăm elementele DOM necesare
const searchInput = document.getElementById('search-input');
const searchButton = document.getElementById('search-button');
const resultsContainer = document.getElementById('results-container');

// URL-ul de bază pentru API
const OPEN_LIBRARY_API = 'https://openlibrary.org/search.json';

// Funcție pentru a face căutarea
async function searchBooks(query) {
    try {
        // Afișăm un indicator de încărcare
        resultsContainer.innerHTML = '<div class="loading">Se caută cărți...</div>';

        // Construim URL-ul pentru căutare
        const searchUrl = `${OPEN_LIBRARY_API}?q=${encodeURIComponent(query)}&limit=12`;

        // Facem cererea către API
        const response = await fetch(searchUrl);
        
        if (!response.ok) {
            throw new Error('Eroare de rețea');
        }

        const data = await response.json();

        // Verificăm dacă avem rezultate
        if (data.numFound === 0) {
            resultsContainer.innerHTML = '<div class="no-results">Nu au fost găsite cărți care să corespundă căutării.</div>';
            return;
        }

        // Afișăm rezultatele
        displayResults(data.docs);

    } catch (error) {
        console.error('Eroare:', error);
        resultsContainer.innerHTML = `
            <div class="error">
                A apărut o eroare în timpul căutării. Vă rugăm să încercați din nou.
            </div>
        `;
    }
}

// Funcție pentru a afișa rezultatele
function displayResults(books) {
    // Curățăm containerul de rezultate
    resultsContainer.innerHTML = '';

    // Procesăm fiecare carte și creăm cardurile
    books.forEach(book => {
        // Construim URL-ul pentru coperta cărții
        const coverId = book.cover_i;
        const coverUrl = coverId 
            ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
            : 'https://via.placeholder.com/200x300?text=No+Cover';

        // Creăm elementul pentru card
        const bookCard = document.createElement('div');
        bookCard.className = 'book-card';
        
        // Adăugăm conținutul HTML pentru card
        bookCard.innerHTML = `
            <img 
                src="${coverUrl}" 
                alt="${book.title}" 
                class="book-cover"
                onerror="this.src='https://via.placeholder.com/200x300?text=No+Cover'"
            >
            <div class="book-info">
                <h3 class="book-title">${book.title}</h3>
                <p class="book-author">${formatAuthors(book.author_name)}</p>
            </div>
        `;

        // Adăugăm cardul în container
        resultsContainer.appendChild(bookCard);
    });
}

// Funcție pentru formatarea listei de autori
function formatAuthors(authors) {
    if (!authors || authors.length === 0) {
        return 'Autor necunoscut';
    }
    return authors.slice(0, 2).join(', ') + (authors.length > 2 ? ' și alții' : '');
}

// Event listener pentru butonul de căutare
searchButton.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        searchBooks(query);
    }
});

// Event listener pentru căutare la apăsarea Enter
searchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
        const query = searchInput.value.trim();
        if (query) {
            searchBooks(query);
        }
    }
});

// Adăugăm stil pentru stările de loading și eroare
const style = document.createElement('style');
style.textContent = `
    .loading, .error, .no-results {
        text-align: center;
        padding: 2rem;
        color: var(--text-secondary);
        width: 100%;
    }

    .error {
        color: #d32f2f;
        background-color: #ffebee;
        border-radius: 8px;
        padding: 1rem;
    }

    .no-results {
        background-color: var(--primary-light);
        border-radius: 8px;
        padding: 1rem;
    }
`;
document.head.appendChild(style);
