import React, { useState } from 'react';
import axios from 'axios';
import { Search, Clock, TrendingUp, BarChart3, AlertCircle } from 'lucide-react';
import './App.css';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080/api';

  const handleSearch = async () => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get(
        `${API_URL}/search/compare?query=${encodeURIComponent(query)}`,
        { timeout: 60000 } // 60 seconds timeout
      );
      setResults(response.data);
    } catch (err) {
      console.error('Search error:', err);
      setError(
        err.response?.data?.error || 
        err.message || 
        'Lỗi kết nối! Vui lòng kiểm tra backend và FastAPI.'
      );
    } finally {
      setLoading(false);
    }
  };

  const getAccuracyScore = (method) => {
    if (!results) return 0;
    const methodResults = results.results[method];
    if (!methodResults.results || !methodResults.results.length) return 0;
    
    const avgScore = methodResults.results.reduce((sum, book) => {
      return sum + (book.similarity || book.score || 0.5);
    }, 0) / methodResults.results.length;
    
    return (avgScore * 100).toFixed(1);
  };

  const sampleQueries = [
    'sách về cuộc phiêu lưu của trẻ em',
    'tìm truyện về tình yêu tuổi học trò',
    'sách kể về cuộc sống nông thôn',
    'tác phẩm phê phán xã hội'
  ];

  return (
    <div className="app-container">
      <div className="content-wrapper">
        {/* Header */}
        <header className="header">
          <h1>📊 So Sánh Hiệu Suất Tìm Kiếm</h1>
          <p>AMR Semantic vs Keyword vs Embedding</p>
        </header>

        {/* Search Bar */}
        <div className="search-section">
          <div className="search-bar">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Nhập câu tìm kiếm (VD: sách về phiêu lưu cho trẻ em)"
              disabled={loading}
            />
            <button
              onClick={handleSearch}
              disabled={loading || !query.trim()}
              className="search-button"
            >
              <Search size={20} />
              <span>{loading ? 'Đang tìm...' : 'Tìm kiếm'}</span>
            </button>
          </div>

          {error && (
            <div className="error-message">
              <AlertCircle size={20} />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results */}
        {results && !error && (
          <>
            {/* Performance Metrics */}
            <div className="metrics-grid">
              {['keyword', 'embedding', 'semantic'].map((method) => {
                const methodData = results.results[method];
                const methodNames = {
                  keyword: 'Keyword Search',
                  embedding: 'Embedding Search',
                  semantic: 'AMR Semantic'
                };
                const icons = {
                  keyword: '🔤',
                  embedding: '🧮',
                  semantic: '🧠'
                };
                
                return (
                  <div key={method} className="metric-card">
                    <div className="metric-icon">{icons[method]}</div>
                    <h3>{methodNames[method]}</h3>
                    <div className="metric-stats">
                      <div className="stat-item">
                        <Clock size={16} />
                        <span>{methodData.timeMs}ms</span>
                      </div>
                      <div className="stat-item">
                        <BarChart3 size={16} />
                        <span>{methodData.count} kết quả</span>
                      </div>
                      <div className="stat-item">
                        <TrendingUp size={16} />
                        <span>Độ chính xác: {getAccuracyScore(method)}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Results Comparison */}
            <div className="results-grid">
              {Object.entries(results.results).map(([method, data]) => (
                <div key={method} className="result-column">
                  <h3 className="result-header">
                    {method === 'keyword' && '🔤 Keyword'}
                    {method === 'embedding' && '🧮 Embedding'}
                    {method === 'semantic' && '🧠 AMR Semantic'}
                  </h3>
                  
                  <div className="books-list">
                    {data.results && data.results.slice(0, 5).map((book, idx) => (
                      <div key={book._id} className={`book-card ${method}`}>
                        <div className="book-header">
                          <span className="rank">#{idx + 1}</span>
                          {book.similarity && (
                            <span className="score">
                              {(book.similarity * 100).toFixed(1)}%
                            </span>
                          )}
                        </div>
                        <h4>{book.title}</h4>
                        <p className="author">{book.author}</p>
                        <p className="description">
                          {book.description.substring(0, 100)}...
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Conclusion */}
            <div className="conclusion">
              <h2>🏆 Kết Luận</h2>
              <p>
                <strong>AMR Semantic Search</strong> cho độ chính xác cao hơn trong việc hiểu ngữ nghĩa, 
                trong khi <strong>Keyword Search</strong> nhanh nhất cho tìm kiếm đơn giản, 
                và <strong>Embedding Search</strong> cân bằng giữa tốc độ và độ chính xác.
              </p>
            </div>
          </>
        )}

        {/* Sample Queries */}
        {!results && !error && (
          <div className="sample-queries">
            <h3>💡 Thử các câu truy vấn sau:</h3>
            <div className="query-buttons">
              {sampleQueries.map((sample, idx) => (
                <button
                  key={idx}
                  onClick={() => setQuery(sample)}
                  className="query-button"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;