const Nav = ({ query, onSearch}) => {
  return (
    <nav>
      <span className="logo">ImageWeb</span>
      <input
        type="text"
        className="search"
        placeholder="Search"
        value={query}
        onChange={(e) => onSearch(e.target.value)}
      />
    </nav>
  )
}

export default Nav