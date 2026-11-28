import { useEffect, useState } from "react";

import {
  Gift,
  Copy,
  Check,
  Users,
  UserCheck,
  Trophy,
  Share2,
  UserPlus,
  Mail,
  MessageCircle,
  Link,
  ArrowRight,
  Clock,
} from "lucide-react";

import HomeNavbar from "../../components/HomeNavbar/HomeNavbar";
import Footer from "../../components/Footer/Footer";
import ProfileSidebar from "../../components/Sidebar/Sidebar";
import { getProfile } from "../../services/profileService";

import "./ReferAndEarn.css";

const ReferAndEarn = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const response = await getProfile();

        if (response.success) {
          setUser(response.user);
        } else {
          setError(response.message || "Unable to load your referral details.");
        }
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your referral details.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const referralCode = user?.referralId || "";

  const referralLink = referralCode
    ? `${window.location.origin}/signup?referralId=${encodeURIComponent(
        referralCode,
      )}`
    : "";

  const copyText = async (text, type) => {
    if (!text) return;

    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);

      window.setTimeout(() => {
        setCopied("");
      }, 2000);
    } catch (err) {
      console.error("Unable to copy:", err);
      setError("Unable to copy. Please copy the text manually.");
    }
  };

  const shareWhatsApp = () => {
    if (!referralLink) return;

    const message = `Join me on Booksy and discover your next favourite book! Sign up using my referral link: ${referralLink}`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  };

  const shareEmail = () => {
    if (!referralLink) return;

    const subject = "Let's discover books on Booksy!";
    const body = `Join me on Booksy and explore amazing books. Sign up using my referral link: ${referralLink}`;

    window.location.href = `mailto:?subject=${encodeURIComponent(
      subject,
    )}&body=${encodeURIComponent(body)}`;
  };

  if (loading) {
    return (
      <div className="refer-page">
        <HomeNavbar />
        <div className="refer-page-message">
          Loading your referral details...
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="refer-page">
      <HomeNavbar />

      {/* FULL-WIDTH HERO — SAME POSITION AS PROFILE */}
      <section className="refer-hero">
        {" "}
        <div className="refer-hero-image" />
        <div className="refer-hero-content">
          <span className="refer-eyebrow">
            <Gift size={17} />
            BOOKSY REWARDS
          </span>

          <h1>
            Share the Love
            <br />
            of Reading
          </h1>

          <div className="refer-ornament" aria-hidden="true">
            <span />
            <b>❧</b>
            <span />
          </div>

          <p>
            Invite your friends to Booksy and enjoy the joy of discovering
            wonderful stories together.
          </p>
        </div>
        <div className="refer-hero-decoration" aria-hidden="true">
          <Gift size={112} strokeWidth={1.1} />
        </div>
      </section>

      {/* MAIN PAGE LAYOUT — SAME STRUCTURE AS PROFILE */}
      <main className="refer-container">
        <div className="refer-layout">
          {/* SIDEBAR */}
          <ProfileSidebar />

          {/* MAIN CONTENT */}
          <div className="refer-content">
            {error && (
              <p className="refer-inline-error" role="alert">
                {error}
              </p>
            )}

            {/* REFERRAL CODE AND SHARING */}
            <section className="refer-share-card">
              <div className="refer-code-section">
                <span className="refer-small-heading">YOUR REFERRAL CODE</span>

                {referralCode ? (
                  <>
                    <div className="refer-code-row">
                      <div className="refer-code-value">{referralCode}</div>

                      <button
                        type="button"
                        className="refer-copy-button"
                        onClick={() => copyText(referralCode, "code")}
                      >
                        {copied === "code" ? (
                          <Check size={17} />
                        ) : (
                          <Copy size={17} />
                        )}

                        {copied === "code" ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <button
                      type="button"
                      className="refer-link-copy"
                      onClick={() => copyText(referralLink, "link")}
                    >
                      <Link size={16} />
                      <span>{referralLink}</span>

                      {copied === "link" ? (
                        <Check size={16} />
                      ) : (
                        <Copy size={15} />
                      )}
                    </button>
                  </>
                ) : (
                  <p className="refer-no-code">
                    Your referral code is not available yet. Please contact
                    support or try again later.
                  </p>
                )}
              </div>

              <div className="refer-share-section">
                <span className="refer-small-heading">
                  SHARE YOUR REFERRAL LINK
                </span>

                <div className="refer-share-actions">
                  <button
                    type="button"
                    onClick={shareWhatsApp}
                    disabled={!referralLink}
                    className="refer-share-option whatsapp"
                  >
                    <span>
                      <MessageCircle size={23} />
                    </span>
                    WhatsApp
                  </button>

                  <button
                    type="button"
                    onClick={shareEmail}
                    disabled={!referralLink}
                    className="refer-share-option email"
                  >
                    <span>
                      <Mail size={23} />
                    </span>
                    Email
                  </button>

                  <button
                    type="button"
                    onClick={() => copyText(referralLink, "link")}
                    disabled={!referralLink}
                    className="refer-share-option copy-link"
                  >
                    <span>
                      {copied === "link" ? (
                        <Check size={23} />
                      ) : (
                        <Link size={23} />
                      )}
                    </span>
                    Copy Link
                  </button>
                </div>
              </div>
            </section>

            {/* HOW IT WORKS */}
            <section className="refer-how-section">
              <div className="refer-section-title">
                <span />
                <h2>How It Works</h2>
                <span />
              </div>

              <div className="refer-steps">
                <article className="refer-step">
                  <span className="refer-step-number">1</span>

                  <Share2 className="refer-step-icon" size={36} />

                  <div>
                    <h3>Share Your Code</h3>
                    <p>Invite your friends using your referral code or link.</p>
                  </div>
                </article>

                <ArrowRight className="refer-step-arrow" size={23} />

                <article className="refer-step">
                  <span className="refer-step-number">2</span>

                  <UserPlus className="refer-step-icon" size={36} />

                  <div>
                    <h3>They Join</h3>
                    <p>
                      Your friend signs up on Booksy using your referral link.
                    </p>
                  </div>
                </article>

                <ArrowRight className="refer-step-arrow" size={23} />

                <article className="refer-step">
                  <span className="refer-step-number">3</span>

                  <Gift className="refer-step-icon" size={36} />

                  <div>
                    <h3>You Both Earn</h3>
                    <p>Rewards will be added when the referral qualifies.</p>
                  </div>
                </article>
              </div>
            </section>

            {/* REWARDS AND HISTORY */}
            <section className="refer-bottom-grid">
              <div className="refer-rewards-card">
                <h2>
                  <Trophy size={23} />
                  Your Rewards
                </h2>

                <div className="refer-reward-stats">
                  <div>
                    <Users size={25} />
                    <span>Total Referrals</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <UserCheck size={25} />
                    <span>Successful Referrals</span>
                    <strong>—</strong>
                  </div>

                  <div>
                    <Gift size={25} />
                    <span>You Earned</span>
                    <strong>—</strong>
                  </div>
                </div>

                <p className="refer-pending-note">
                  <Clock size={14} />
                  Your referral rewards will appear here once tracking is
                  enabled.
                </p>
              </div>

              <div className="refer-history-card">
                <div className="refer-history-heading">
                  <h2>
                    <Clock size={22} />
                    Referral History
                  </h2>
                </div>

                <div className="refer-history-empty">
                  <span>
                    <Users size={27} />
                  </span>

                  <h3>No referral activity yet</h3>

                  <p>
                    Share your referral code with friends. Your referral
                    activity will appear here.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ReferAndEarn;
