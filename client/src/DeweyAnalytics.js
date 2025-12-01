import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import LoadingSpinner from "./LoadingSpinner";
import NavigationBar from "./NavigationBar";

function DeweyAnalytics() {
  const navigate = useNavigate();
  const [brands, setBrands] = useState([]);
  const [spend, setSpend] = useState([]);

  const [loadingBrands, setLoadingBrands] = useState(true);
  const [loadingSpend, setLoadingSpend] = useState(true);

  const [errorBrands, setErrorBrands] = useState(null);
  const [errorSpend, setErrorSpend] = useState(null);

  const [brandFilter, setBrandFilter] = useState("");

  // Fetch brands from API Gateway
  useEffect(() => {
    fetch("/api/brands")
      .then((res) => {
        if (!res.ok) {
          return res.json().then(errData => {
            throw new Error(errData.error || `HTTP ${res.status}: Failed to fetch brands`);
          });
        }
        return res.json();
      })
      .then((data) => {
        console.log("Brands data received:", data);
        setBrands(Array.isArray(data) ? data : []);
        setLoadingBrands(false);
      })
      .catch((err) => {
        console.error("Error fetching brands:", err);
        setErrorBrands(err.message || "Failed to fetch brands. Check console for details.");
        setLoadingBrands(false);
      });
  }, []);

  // Fetch daily spend from API Gateway
  useEffect(() => {
    fetch("/api/daily-spend")
      .then((res) => {
        if (!res.ok) {
          return res.json().then(errData => {
            throw new Error(errData.error || `HTTP ${res.status}: Failed to fetch daily spend`);
          });
        }
        return res.json();
      })
      .then((data) => {
        console.log("Daily spend data received:", data);
        setSpend(Array.isArray(data) ? data : []);
        setLoadingSpend(false);
      })
      .catch((err) => {
        console.error("Error fetching daily spend:", err);
        setErrorSpend(err.message || "Failed to fetch daily spend. Check console for details.");
        setLoadingSpend(false);
      });
  }, []);

  // Calculate BI-style summaries
  const totalSpend = spend.reduce(
    (sum, row) => sum + (row.SpendAmount || row.Spendamount || row.SpendAmount === 0 ? Number(row.SpendAmount) || 0 : 0),
    0
  );

  const uniqueBrandsCount = new Set(spend.map((row) => row.BrandName)).size;
  const uniqueStatesCount = new Set(spend.map((row) => row.StateAbbr)).size;

  // Brand name filter
  const filteredSpend = spend.filter((row) =>
    brandFilter
      ? row.BrandName &&
        row.BrandName.toLowerCase().includes(brandFilter.toLowerCase())
      : true
  );

  const handleBack = () => {
    const userId = localStorage.getItem('userId');
    if (userId) {
      navigate(`/dashboard/${userId}`);
    } else {
      navigate('/');
    }
  };

  const styles = {
    container: {
      padding: "20px",
      fontFamily: "sans-serif",
      maxWidth: "1400px",
      margin: "0 auto",
      backgroundColor: "#f5f5f5",
      minHeight: "100vh"
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "20px",
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    },
    title: {
      margin: 0,
      color: "#333"
    },
    backButton: {
      padding: "10px 20px",
      backgroundColor: "#6c757d",
      color: "#fff",
      border: "none",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "14px",
      transition: "background-color 0.3s ease"
    },
    kpiContainer: {
      display: "flex",
      gap: "16px",
      marginBottom: "24px",
      flexWrap: "wrap"
    },
    kpiCard: {
      border: "1px solid #ddd",
      borderRadius: "8px",
      padding: "12px 16px",
      minWidth: "180px",
      backgroundColor: "#fff",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    },
    kpiLabel: {
      fontSize: "12px",
      color: "#666"
    },
    kpiValue: {
      fontSize: "20px",
      fontWeight: "bold",
      color: "#333"
    },
    section: {
      marginTop: "32px",
      backgroundColor: "#fff",
      padding: "20px",
      borderRadius: "8px",
      boxShadow: "0 2px 4px rgba(0,0,0,0.1)"
    },
    sectionTitle: {
      marginTop: 0,
      color: "#333"
    },
    filterContainer: {
      marginBottom: "8px"
    },
    filterInput: {
      padding: "4px 8px",
      border: "1px solid #ddd",
      borderRadius: "4px",
      fontSize: "14px"
    },
    tableContainer: {
      maxHeight: "400px",
      overflowY: "auto",
      overflowX: "auto"
    },
    table: {
      borderCollapse: "collapse",
      width: "100%",
      fontSize: "14px"
    },
    th: {
      border: "1px solid #ddd",
      padding: "8px",
      backgroundColor: "#f8f9fa",
      textAlign: "left",
      position: "sticky",
      top: 0,
      backgroundColor: "#f8f9fa",
      zIndex: 1
    },
    td: {
      border: "1px solid #ddd",
      padding: "8px"
    },
    error: {
      color: "red",
      padding: "10px"
    },
    loading: {
      textAlign: "center",
      padding: "20px"
    }
  };

  return (
    <div>
      <NavigationBar />
      <div style={{...styles.container, paddingTop: '80px'}}>
        <div style={styles.header}>
          <h1 style={styles.title}>Dewey BI Dashboard</h1>
          <button style={styles.backButton} onClick={handleBack}>
            Back to Dashboard
          </button>
        </div>

      {/* KPI cards */}
      <div style={styles.kpiContainer}>
        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Total Spend (sample)</div>
          <div style={styles.kpiValue}>
            ${totalSpend.toLocaleString(undefined, { maximumFractionDigits: 0 })}
          </div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>Unique Brands</div>
          <div style={styles.kpiValue}>{uniqueBrandsCount}</div>
        </div>

        <div style={styles.kpiCard}>
          <div style={styles.kpiLabel}>States Covered</div>
          <div style={styles.kpiValue}>{uniqueStatesCount}</div>
        </div>
      </div>

      {/* BrandDetail table */}
      <section id="brands-section" style={styles.section}>
        <h2 style={styles.sectionTitle}>BrandDetail (Brands)</h2>

        {loadingBrands && (
          <div style={styles.loading}>
            <LoadingSpinner size={32} />
            <p>Loading brand data...</p>
          </div>
        )}
        {errorBrands && <p style={styles.error}>Error: {errorBrands}</p>}

        {!loadingBrands && !errorBrands && (
          <>
            {brands.length === 0 ? (
              <p style={styles.error}>No brand data available. Please check if the dewey service is running and connected to the database.</p>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table} border="1">
                  <thead>
                    <tr>
                      <th style={styles.th}>BrandId</th>
                      <th style={styles.th}>BrandName</th>
                      <th style={styles.th}>BrandType</th>
                      <th style={styles.th}>BrandUrl</th>
                      <th style={styles.th}>IndustryName</th>
                      <th style={styles.th}>SubindustryId</th>
                      <th style={styles.th}>SubindustryName</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brands.map((b) => (
                      <tr key={b.BrandId}>
                        <td style={styles.td}>{b.BrandId}</td>
                        <td style={styles.td}>{b.BrandName}</td>
                        <td style={styles.td}>{b.BrandType}</td>
                        <td style={styles.td}>{b.BrandUrl}</td>
                        <td style={styles.td}>{b.IndustryName}</td>
                        <td style={styles.td}>{b.SubindustryId}</td>
                        <td style={styles.td}>{b.SubindustryName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>

      {/* DailySpend table with filter */}
      <section id="daily-spend-section" style={styles.section}>
        <h2 style={styles.sectionTitle}>DailySpend</h2>

        <div style={styles.filterContainer}>
          <label>
            Filter by BrandName:{" "}
            <input
              type="text"
              value={brandFilter}
              onChange={(e) => setBrandFilter(e.target.value)}
              placeholder="e.g. Walmart"
              style={styles.filterInput}
            />
          </label>
        </div>

        {loadingSpend && (
          <div style={styles.loading}>
            <LoadingSpinner size={32} />
            <p>Loading daily spend data...</p>
          </div>
        )}
        {errorSpend && <p style={styles.error}>Error: {errorSpend}</p>}

        {!loadingSpend && !errorSpend && (
          <>
            {spend.length === 0 ? (
              <p style={styles.error}>No daily spend data available. Please check if the dewey service is running and connected to the database.</p>
            ) : (
              <div style={styles.tableContainer}>
                <table style={styles.table} border="1">
                  <thead>
                    <tr>
                      <th style={styles.th}>BrandId</th>
                      <th style={styles.th}>BrandName</th>
                      <th style={styles.th}>SpendAmount</th>
                      <th style={styles.th}>StateAbbr</th>
                      <th style={styles.th}>TransCount</th>
                      <th style={styles.th}>TransDate</th>
                      <th style={styles.th}>Version</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSpend.length === 0 ? (
                      <tr>
                        <td colSpan="7" style={{...styles.td, textAlign: 'center'}}>
                          No data matches the filter "{brandFilter}"
                        </td>
                      </tr>
                    ) : (
                      filteredSpend.map((row, idx) => (
                        <tr key={idx}>
                          <td style={styles.td}>{row.BrandId}</td>
                          <td style={styles.td}>{row.BrandName}</td>
                          <td style={styles.td}>{row.SpendAmount}</td>
                          <td style={styles.td}>{row.StateAbbr}</td>
                          <td style={styles.td}>{row.TransCount}</td>
                          <td style={styles.td}>{row.TransDate}</td>
                          <td style={styles.td}>{row.Version}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </section>
      </div>
    </div>
  );
}

export default DeweyAnalytics;

