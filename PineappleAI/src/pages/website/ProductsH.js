import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../../styles/ProductsH.css";
import { API_BASE_URL } from "../../config/api";
import { resolveApiImageUrl } from "../../utils/imageUtils";

const resolveProductImageUrl = (imagePath) => {
  return resolveApiImageUrl(imagePath);
};

const Products = () => {

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  // const products = [
  //   {
  //     id: 1,
  //     title: "PAI POS",
  //     img: paiPosImg,
  //   },
  //   {
  //     id: 2,
  //     title: "PAI ERP",
  //     img: paiErpImg,
  //   },
  //   {
  //     id: 3,
  //     title: "PAI SMS",
  //     img: aradanaImg,
  //   },
  // ];
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/products`);
      const data = await res.json();

      // Normalize backend fields
      const normalized = data.map((p) => ({
        id: p._id,
        title: p.productName,
        img: p.productPhoto || null,
        website: p.productWebsite,
      }));

      setProducts(normalized);
    } catch (err) {
      console.error("Error fetching products:", err);
    } finally {
      setLoading(false);
    }
    };


  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <section className="products-container">
      <h2 className="products-title">Our Products</h2>
      <p className="products-subtitle">
        Explore our products designed to make your operations seamless and
        efficient.
      </p>
      

      {loading ? (
        <p>Loading products...</p>
      ) : (
        <div className="products-grid1">
          {products.length === 0 ? (
            <p>No products available.</p>
          ) : (
            products.map((product) => (
              <div key={product.id} className="product-card1">
                {product.img ? (
                  <img
                    src={resolveProductImageUrl(product.img)}
                    alt={product.title}
                    className="product-img1"
                  />
                ) : (
                  <div className="product-img-placeholder">No Image</div>
                )}

                <h3 className="product-name1">{product.title}</h3>

                <a
                  href={
                    product.website && product.website.startsWith("http")
                      ? product.website
                      : `https://${product.website}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="view-btn1"
                >
                  </a>
                <Link to="/products" className="view-btn1">
                   View
                </Link>
                
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
};

export default Products;
