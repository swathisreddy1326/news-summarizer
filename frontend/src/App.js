import React, { useState, useEffect } from 'react';
import axios from 'axios';

function App() {

  const [news, setNews] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [savedSummaries, setSavedSummaries] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeMenu, setActiveMenu] = useState('home');

  useEffect(() => {
    fetchNews();

    const saved = JSON.parse(localStorage.getItem('savedSummaries')) || [];
    setSavedSummaries(saved);

  }, []);

  const fetchNews = async () => {
    try {

      const res = await axios.get('http://localhost:5000/api/news');
      setNews(res.data);

    } catch (error) {
      console.error("Error fetching news:", error);
    }
  };

  const getSummary = async (description, index, article) => {

    setLoading(true);

    try {

      const res = await axios.post(
        'http://localhost:5000/api/summarize',
        { text: description }
      );

      const summaryText = res.data.summary;

      setSummaries(prev => ({
        ...prev,
        [index]: summaryText
      }));

      // SAVE SUMMARY
      const newSaved = [
        ...savedSummaries,
        {
          title: article.title,
          summary: summaryText
        }
      ];

      setSavedSummaries(newSaved);

      localStorage.setItem(
        'savedSummaries',
        JSON.stringify(newSaved)
      );

    } catch (error) {

      alert("Summary failed. Please check backend.");

    }

    setLoading(false);
  };

  return (

    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: '#f4f7fc',
        fontFamily: '"Segoe UI", sans-serif'
      }}
    >

      {/* SIDEBAR */}

      <div
        style={{
          width: '260px',
          backgroundColor: '#ffffff',
          padding: '20px',
          boxShadow: '2px 0 10px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column'
        }}
      >

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            marginBottom: '40px'
          }}
        >
          <span style={{ fontSize: '28px', marginRight: '10px' }}>
            ☁️
          </span>

          <h2
            style={{
              color: '#2c3e50',
              margin: 0,
              fontSize: '20px'
            }}
          >
            CloudBrief
          </h2>

        </div>

        {/* HOME BUTTON */}

        <button
          onClick={() => setActiveMenu('home')}
          style={{
            backgroundColor:
              activeMenu === 'home'
                ? '#eef2ff'
                : 'transparent',

            color:
              activeMenu === 'home'
                ? '#4f46e5'
                : '#7f8c8d',

            border: 'none',
            padding: '12px',
            borderRadius: '8px',
            fontWeight: 'bold',
            marginBottom: '10px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          🏠 Home Feed
        </button>

        {/* SAVED BUTTON */}

        <button
          onClick={() => setActiveMenu('saved')}
          style={{
            backgroundColor:
              activeMenu === 'saved'
                ? '#eef2ff'
                : 'transparent',

            color:
              activeMenu === 'saved'
                ? '#4f46e5'
                : '#7f8c8d',

            border: 'none',
            padding: '12px',
            borderRadius: '8px',
            fontWeight: 'bold',
            marginBottom: '10px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          📁 Saved Summaries
        </button>

        {/* HISTORY */}

        <button
          style={{
            backgroundColor: 'transparent',
            color: '#7f8c8d',
            border: 'none',
            padding: '12px',
            borderRadius: '8px',
            fontWeight: 'bold',
            marginBottom: '10px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          ⏱️ History
        </button>

        {/* SETTINGS */}

        <button
          style={{
            backgroundColor: 'transparent',
            color: '#7f8c8d',
            border: 'none',
            padding: '12px',
            borderRadius: '8px',
            fontWeight: 'bold',
            marginBottom: '10px',
            cursor: 'pointer',
            textAlign: 'left'
          }}
        >
          ⚙️ Settings
        </button>

      </div>

      {/* MAIN CONTENT */}

      <div
        style={{
          flex: 1,
          padding: '30px',
          overflowY: 'auto'
        }}
      >

        {/* TOP BAR */}

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '30px',
            backgroundColor: 'white',
            padding: '15px 25px',
            borderRadius: '12px',
            boxShadow: '0 2px 8px rgba(0,0,0,0.02)'
          }}
        >

          <input
            type="text"
            placeholder="🔍 Search live news..."
            style={{
              width: '400px',
              padding: '10px 15px',
              borderRadius: '8px',
              border: '1px solid #e0e0e0',
              backgroundColor: '#f9f9f9',
              outline: 'none'
            }}
          />

          <div
            style={{
              display: 'flex',
              alignItems: 'center'
            }}
          >

            <span
              style={{
                fontWeight: 'bold',
                color: '#2c3e50',
                marginRight: '15px'
              }}
            >
              Admin User
            </span>

            <div
              style={{
                width: '40px',
                height: '40px',
                backgroundColor: '#4f46e5',
                borderRadius: '50%',
                color: 'white',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                fontWeight: 'bold'
              }}
            >
              A
            </div>

          </div>

        </div>

        {/* HOME PAGE */}

        {
          activeMenu === 'home' ? (

            <>

              <h2
                style={{
                  color: '#2c3e50',
                  marginBottom: '20px'
                }}
              >
                Latest Headlines
              </h2>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns:
                    'repeat(auto-fill, minmax(400px, 1fr))',

                  gap: '20px'
                }}
              >

                {
                  news.map((article, index) => (

                    article.description && (

                      <div
                        key={index}
                        style={{
                          backgroundColor: 'white',
                          padding: '20px',
                          borderRadius: '12px',
                          boxShadow:
                            '0 4px 12px rgba(0,0,0,0.05)'
                        }}
                      >

                        <h3
                          style={{
                            fontSize: '1.1rem',
                            color: '#333'
                          }}
                        >
                          {article.title}
                        </h3>

                        <p
                          style={{
                            color: '#666',
                            lineHeight: '1.5'
                          }}
                        >
                          {article.description}
                        </p>

                        {
                          summaries[index] ? (

                            <div
                              style={{
                                marginTop: '15px',
                                padding: '15px',
                                backgroundColor: '#eef2ff',
                                borderRadius: '10px',
                                borderLeft:
                                  '5px solid #4f46e5'
                              }}
                            >

                              <strong
                                style={{
                                  color: '#4f46e5'
                                }}
                              >
                                🤖 Gemini AI Summary:
                              </strong>

                              <p
                                style={{
                                  marginTop: '10px',
                                  color: '#333'
                                }}
                              >
                                {summaries[index]}
                              </p>

                            </div>

                          ) : (

                            <button

                              onClick={() =>
                                getSummary(
                                  article.description,
                                  index,
                                  article
                                )
                              }

                              disabled={loading}

                              style={{
                                marginTop: '15px',
                                padding: '12px',
                                backgroundColor: '#4f46e5',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                width: '100%'
                              }}
                            >

                              ✨ Generate AI Summary

                            </button>

                          )
                        }

                      </div>

                    )

                  ))
                }

              </div>

            </>

          ) : (

            <>
              <h2
                style={{
                  color: '#2c3e50',
                  marginBottom: '20px'
                }}
              >
                Saved Summaries
              </h2>

              {
                savedSummaries.length === 0 ? (

                  <p>No saved summaries yet.</p>

                ) : (

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fill, minmax(400px, 1fr))',

                      gap: '20px'
                    }}
                  >

                    {
                      savedSummaries.map((item, index) => (

                        <div
                          key={index}
                          style={{
                            backgroundColor: 'white',
                            padding: '20px',
                            borderRadius: '12px',
                            boxShadow:
                              '0 4px 12px rgba(0,0,0,0.05)'
                          }}
                        >

                          <h3>{item.title}</h3>

                          <div
                            style={{
                              marginTop: '15px',
                              padding: '15px',
                              backgroundColor: '#eef2ff',
                              borderRadius: '10px',
                              borderLeft:
                                '5px solid #4f46e5'
                            }}
                          >

                            <strong
                              style={{
                                color: '#4f46e5'
                              }}
                            >
                              🤖 Saved Summary:
                            </strong>

                            <p
                              style={{
                                marginTop: '10px'
                              }}
                            >
                              {item.summary}
                            </p>

                          </div>

                        </div>

                      ))
                    }

                  </div>

                )
              }

            </>

          )
        }

      </div>

    </div>

  );
}

export default App;