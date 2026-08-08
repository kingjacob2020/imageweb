import Gallery from './components/Gallery';
import './App.css';
import Nav from './components/Nav';
import { useState } from 'react';
import Upload from './components/Upload.jsx';

function App() {
  const [query, setQuery] = useState('');

  const handleSearch = (searchQuery) => {
    setQuery(searchQuery);
  };

  return (
    <div className="App">
      <Nav query={query} onSearch={handleSearch} />
      <div className="container">
      <Upload />
      <Gallery query={query} />
      </div>
    </div>
  );
}

export default App;