import {
  TriangleAlert,
} from "lucide-react";

import "./DashboardRight.css";


const topSellingBooks = [
  {
    name: "The Great Gatsby",
    sales: 120,
    price: "$15.99",
  },
  {
    name: "Atomic Habits",
    sales: 95,
    price: "$18.50",
  },
  {
    name: "The Alchemist",
    sales: 82,
    price: "$14.99",
  },
  {
    name: "Ikigai",
    sales: 75,
    price: "$12.99",
  },
];
const lowStock = [
  {
    name: "Tudor Pelagos 39",
    sku: "SKU: TUD-PEL-39",
    stock: "2 left",
  },
  {
    name: "IWC Portugieser",
    sku: "SKU: IWC-POR-01",
    stock: "1 left",
  },
  {
    name: "Breitling Navitimer",
    sku: "SKU: BRE-NAV-41",
    stock: "3 left",
  },
];

const DashboardRight = () => {
  return (
    <div className="dashboard-right">

      {/* TOP SELLING */}

      <section className="selling-section">

        <div className="right-section-header">

          <h3>Top Selling Books</h3>

          <button>Report</button>

        </div>


        {topSellingBooks.map((book) => (

          <div
            className="book-item"
            key={book.name}
          >

            <div className="book-image">
              📘
            </div>

            <div className="book-info">

              <strong>{book.name}</strong>

              <span>{book.type}</span>

            </div>

            <div className="book-price">

              <strong>{book.price}</strong>

              <span>{book.sales}</span>

            </div>

          </div>

        ))}

      </section>


      {/* LOW STOCK */}

      <section className="low-stock-section">

        <div className="low-stock-title">

          <TriangleAlert size={13} />

          <h3>Low Stock Alerts</h3>

        </div>


        {lowStock.map((item) => (

          <div
            className="stock-item"
            key={item.name}
          >

            <div>

              <strong>
                {item.name}
              </strong>

              <span>
                {item.sku}
              </span>

            </div>

            <div className="stock-count">
              <i></i>
              {item.stock}
            </div>

          </div>

        ))}

      </section>

    </div>
  );
};

export default DashboardRight;