"use client";
import {
  ArrowRight,
  ChefHat,
  Flame,
  Play,
  Leaf,
  ArrowUpRight,
} from "lucide-react";
export default function Welcome({
  enter,
  tour,
}: {
  enter: () => void;
  tour: () => void;
}) {
  return (
    <main className="welcome">
      <div
        className="welcome-image"
        role="img"
        aria-label="Chef welcoming you into a warmly lit restaurant kitchen"
      />
      <div className="welcome-shade" />
      <header className="welcome-header">
        <a className="brand" href="#">
          <span className="brand-icon">
            <ChefHat size={23} />
          </span>
          KitchenFlow<span className="edition">ATELIER EDITION</span>
        </a>
        <span className="welcome-label">
          <span className="live-dot" /> YOUR EVENING, IN HARMONY
        </span>
        <button className="welcome-link" onClick={enter}>
          Enter the kitchen <ArrowUpRight size={17} />
        </button>
      </header>
      <section className="welcome-copy">
        <p className="eyebrow">
          <span /> THE ART OF A WELL-RUN KITCHEN
        </p>
        <h1>
          Great service.
          <br />
          Beautifully
          <br />
          <em>orchestrated.</em>
        </h1>
        <p className="welcome-description">
          Behind every memorable meal is a kitchen in flow.
          <br className="desktop-break" /> Step inside. Your next great service
          starts here.
        </p>
        <div className="welcome-actions">
          <button className="primary" onClick={enter}>
            Let’s cook <ArrowRight size={19} />
          </button>
          <button className="watch" onClick={tour}>
            <span>
              <Play size={15} fill="currentColor" />
            </span>
            Take a guided tour
          </button>
        </div>
        <div className="welcome-note">
          <span className="chef-initial">M</span>
          <div>
            <strong>“A little less chaos. A lot more craft.”</strong>
            <small>Mateo · Your demo kitchen’s head chef</small>
          </div>
        </div>
      </section>
      <div className="chef-caption">
        <span className="tiny-line" />
        <p>MEET YOUR KITCHEN</p>
        <h2>Welcome to the pass.</h2>
        <span>Consider every detail, taken care of.</span>
      </div>
      <footer className="welcome-footer">
        <div>
          <Flame size={18} />
          <span>One service. Every station. In sync.</span>
        </div>
        <div>
          <Leaf size={16} />
          <span>Thoughtfully made for the people behind the plate.</span>
        </div>
        <span className="demo-label">INTERACTIVE PORTFOLIO DEMO</span>
      </footer>
    </main>
  );
}
