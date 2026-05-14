import { Link } from "react-router-dom";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-content">

        <div>
          <div className="footer-brand">StudyBuddy — Learn together, grow together.</div>
          <p className="footer-desc">
            An educational platform that brings students together in collaborative study sessions.
            Study with your peers and achieve your academic goals.
          </p>
        </div>

        <div>
          <div className="footer-heading">Links</div>
          <ul className="footer-links">
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/create">Create Session</Link></li>
            <li><Link to="/register">Register</Link></li>
          </ul>
        </div>

        <div>
          <div className="footer-heading">Contact</div>
          <ul className="footer-links">
            <li>
              <a href="https://www.instagram.com/studybuddy463?igsh=NGpocHU5YjZxZTNh" target="_blank">
                Instagram
              </a>
            </li>
            <li>
              <a href="https://web.facebook.com/profile.php?id=61589794973269&__cft__[0]=AZaPTN0dhLuH9c-hJC9vSNfRvWg3hXTJkayvJFs_ymxZm_PfqNiUEi8qiPwcRQnAmtVoOU9KpoRIZC9i69OG5Fa6W6I0cMYSPlqr5EvEXibx_MDUyxnXUdIm2GA6KoV2zgcyYVseVmyxinbPNUNfr8-4jajgCVAf10IE9Wm-plhM6SFv1LbwqmssaOOwQmlwOfkb2-6gJsZ_voDbtAdfuRVe&__tn__=-]C%2CP-R" target="_blank">
                Facebook
              </a>
            </li>
            <li><a href="#">Support</a></li>
          </ul>
        </div>

      </div>
      <div className="footer-bottom">
        © {year} Study Buddy. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;