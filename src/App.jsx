import Gallery from './components/Gallery';
import './App.css';
import Nav from './components/Nav';
import { useState } from 'react';

function App() {
  const [query, setQuery] = useState('');

  const handleSearch = (searchQuery) => {
    setQuery(searchQuery);
  };

  return (
    <div className="App">
      <Nav query={query} onSearch={handleSearch} />
      <Gallery query={query} />
    </div>
  );
}

export default App;