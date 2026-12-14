import React from "react";
import "../styles/home.css";
import HeroCarousel from "./HeroCarousel";
import Footer from "./Footer";
import HomeNavbar from "./HomeNavbar";
import FormSection from "./FormSection";
import CoursesSection from "./CourseSection";
import Services from "./Services";

function Home() {


  return (
    <div>
      <HomeNavbar />
      <HeroCarousel />
      <FormSection />
      <CoursesSection />
      <Services />
      <Footer />

    </div>
  );
}

export default Home;