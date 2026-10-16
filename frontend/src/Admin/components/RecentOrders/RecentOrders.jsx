import "./RecentOrders.css";

const orders = [
  {
    id: "#ORD-7352",
    customer: "Eleanor Pena",
    product: "Rolex Submariner Date",
    price: "$14,500",
    status: "Delivered",
  },
  {
    id: "#ORD-7351",
    customer: "Wade Warren",
    product: "Omega Speedmaster",
    price: "$6,300",
    status: "Processing",
  },
  {
    id: "#ORD-7350",
    customer: "Jacob Jones",
    product: "Patek Philippe Nautilus",
    price: "$35,000",
    status: "Shipped",
  },
  {
    id: "#ORD-7349",
    customer: "Dianne Russell",
    product: "Audemars Piguet Royal Oak",
    price: "$28,400",
    status: "Pending",
  },
  {
    id: "#ORD-7348",
    customer: "Cody Fisher",
    product: "Tudor Black Bay 58",
    price: "$3,900",
    status: "Delivered",
  },
];

const RecentOrders = () => {
  return (
    <section className="recent-orders">

      <div className="section-header">

        <h3>Recent Orders</h3>

        <button>View All</button>

      </div>


      <div className="orders-table">

        <div className="order-row order-header">

          <span>Order ID</span>
          <span>Customer</span>
          <span>Product</span>
          <span>Price</span>
          <span>Status</span>

        </div>


        {orders.map((order) => (

          <div
            className="order-row"
            key={order.id}
          >

            <span>{order.id}</span>

            <span>
              {order.customer}
            </span>

            <span>
              {order.product}
            </span>

            <span className="price">
              {order.price}
            </span>

            <span>
              <span
                className={`status ${order.status.toLowerCase()}`}
              >
                {order.status}
              </span>
            </span>

          </div>

        ))}

      </div>

    </section>
  );
};

export default RecentOrders;