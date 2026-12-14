const Nav = ({ query, onSearch}) => {
  return (
    <nav>
      <div className="nav-inner">
        <span className="logo">ImageWeb</span>
        <input
          type="text"
          className="search"
          placeholder="Search by tag"
          aria-label="Search by tag"
          value={query}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>
    </nav>
  )
}

export default Nav