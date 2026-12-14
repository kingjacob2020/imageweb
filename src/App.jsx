import Gallery from './components/Gallery';
import './App.css';
import Nav from './components/Nav';
import { useState } from 'react';
import Upload from './components/Upload.jsx';

function App() {
  const [query, setQuery] = useState('');
  const [refreshCount, setRefreshCount] = useState(0);

  const handleSearch = (searchQuery) => {
    setQuery(searchQuery);
  };

  const handleUploadComplete = () => {
    setRefreshCount(refreshCount+1);
  };

  return (
    <div className="App">
      <Nav query={query} onSearch={handleSearch} />
      <div className="container">
      <Upload onUploadComplete={handleUploadComplete} />
      <Gallery query={query} refreshCount={refreshCount} onTagClick={handleSearch} />
      </div>
    </div>
  );
}

export default App;