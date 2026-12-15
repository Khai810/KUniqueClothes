function BannerIncidator(props) {
  return (
    <button
      type="button"
      data-bs-target="#bannerIndicators"
      data-bs-slide-to={props.index}
      className={props.active ? "active" : ""}
      aria-current={props.active}
    />
  );
}

function BannerImage(props) {
  return (
    <div
      className={"carousel-item " + (props.active ? "active" : "")}
      data-bs-interval="5000"
    >
      <div
        className="ratio"
        style={{ "--bs-aspect-ratio": "50%", maxHeight: "900px" }}
      >
        <img
          className="d-block w-100 h-100 bg-dark cover"
          alt={props.name}
          src={props.image}
          style={{
            objectPosition: "top",
          }}
        />
      </div>
      <div className="carousel-caption d-none d-lg-block">
        <h5>AaKk Fashion</h5>
        <p>Đem đến những sản phẩm thời trang chất lượng, hợp xu hướng.</p>
      </div>
    </div>
  );
}

function Banner() {
  const BannerZero = process.env.PUBLIC_URL + "/Banner1.jpg";
  const BannerOne = process.env.PUBLIC_URL + "/Banner2.jpg";
  const BannerTwo = process.env.PUBLIC_URL + "/Banner3.jpg";
  return (
    <div
      id="bannerIndicators"
      className="carousel slide"
      data-bs-ride="carousel"
      style={{ marginTop: "77px" }}
    >
      <div className="carousel-indicators">
        <BannerIncidator index="0" active={true} />
        <BannerIncidator index="1" />
        <BannerIncidator index="2" />
      </div>
      <div className="carousel-inner">
        <BannerImage image={BannerZero} active={true} />
        <BannerImage image={BannerOne} />
        <BannerImage image={BannerTwo} />
      </div>
    </div>
  );
}

export default Banner;
