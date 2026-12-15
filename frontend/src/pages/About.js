import React from "react";
import { Link } from "react-router-dom";
import ScrollToTopOnMount from "../template/ScrollToTopOnMount";
const logo = process.env.PUBLIC_URL + "/logo.jpg";
const banner = process.env.PUBLIC_URL + "/Banner1.jpg";

const About = () => (
  <div className="container-fluid full-wrapper mt-5">
    <ScrollToTopOnMount />
    <div className="container content-section">
      <div className="row">
        <div className="col-12 text-center mb-5">
          <img src="/img/images.png" alt="" />
          <h1>ABOUT US - AaKk</h1>
        </div>
      </div>
      <div className="row">
        <div className="col-md-6">
          <h2>Lịch sử hình thành</h2>
          <p>
            AaKk được thành lập vào năm 2025, với mong muốn mang đến cho khách
            hàng những sản phẩm thời trang nam và nữ hiện đại, trẻ trung và đa
            phong cách.
          </p>
          <p>
            Tên gọi AaKk tượng trưng cho sự sáng tạo không giới hạn và cá tính
            riêng biệt – nơi mỗi khách hàng đều có thể tìm thấy phong cách phù
            hợp với chính mình
          </p>
        </div>
        <div className="col-md-6 text-center">
          <img
            src={logo}
            alt="Lịch sử AaKk"
            className="img-fluid rounded"
            style={{
              maxWidth: "15rem",
            }}
          />
        </div>
      </div>
      <hr className="my-5" />
      <div className="row">
        <div className="col-md-6 order-md-2">
          <h2>Sứ mệnh và tầm nhìn</h2>
          <p>
            Tại AaKk, chúng tôi tin rằng thời trang không chỉ là quần áo – đó
            còn là cách bạn thể hiện bản thân, phong cách sống và cá tính riêng.
          </p>
          <p>
            Mang đến những sản phẩm thời trang chất lượng, hợp xu hướng, giá trị
            xứng đáng, giúp khách hàng tự tin và khác biệt
          </p>
          <p>
            Trở thành thương hiệu thời trang được giới trẻ Việt Nam yêu thích,
            gắn liền với phong cách hiện đại, năng động và sáng tạo.
          </p>
        </div>
        <div className="col-md-6 order-md-1">
          <img src={banner} alt="Sứ mệnh Nike" className="img-fluid rounded" />
        </div>
      </div>
      <hr className="my-5" />
      <div className="text-center mb-4">
        <h2>Khách Hàng Nói Gì Về Chúng Tôi</h2>
      </div>
      <div className="row">
        <div className="col-md-4">
          <blockquote className="blockquote">
            <p>
              “Quần áo rất hợp xu hướng, chất liệu thoải mái, mặc lên rất tự
              tin.”
            </p>
            <footer className="blockquote-footer">Nguyễn Văn Hùng</footer>
          </blockquote>
        </div>
        <div className="col-md-4">
          <blockquote className="blockquote">
            <p>
              “Mua online cực kỳ nhanh, đóng gói đẹp, sản phẩm đúng như mô tả.”
            </p>
            <footer className="blockquote-footer">Trần Thị Mai</footer>
          </blockquote>
        </div>
        <div className="col-md-4">
          <blockquote className="blockquote">
            <p>
              “AaKk giúp mình mix đồ dễ dàng hơn, phong cách vừa cá tính vừa
              lịch sự.”
            </p>
            <footer className="blockquote-footer">Lê Quang Dũng</footer>
          </blockquote>
        </div>
      </div>
      <hr className="my-5" />
      <div className="text-center">
        <h3>Tham Gia Cùng AaKk</h3>
        <p>
          AaKk luôn chào đón bạn trở thành một phần của cộng đồng yêu thời
          trang. Hãy theo dõi chúng tôi để cập nhật những bộ sưu tập mới nhất và
          nhận ưu đãi đặc biệt!
        </p>
        <div className="text-center mt-3">
          <Link to="/products" className="btn btn-dark">
            Tất Cả Sản Phẩm
          </Link>
        </div>
      </div>
      <hr className="my-5" />
    </div>
  </div>
);

export default About;
