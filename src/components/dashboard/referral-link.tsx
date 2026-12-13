import { UserRound } from "lucide-react";
import { referralCode, referralLink, referralSponsor } from "@/data/demo";
import { CopyButton, Panel } from "./shared";

export function ReferralSponsorCard() {
  return (
    <Panel className="referral-sponsor">
      <span className="referral-sponsor-icon">
        <UserRound size={17} />
      </span>
      <div className="referral-sponsor-text">
        <span>Your sponsor</span>
        <strong>{referralSponsor.name}</strong>
      </div>
      <span className="referral-sponsor-code">{referralSponsor.code}</span>
    </Panel>
  );
}

export function ReferralLinkCard() {
  return (
    <Panel className="referral-link-card">
      <h3>Your Referral Link</h3>
      <div className="referral-link-row">
        <div className="referral-link-field">
          <span className="referral-link-value">{referralLink}</span>
          <CopyButton text={referralLink} label="Copy Link" />
        </div>
        <div className="referral-code-box">
          <span>
            Code: <strong>{referralCode}</strong>
          </span>
          <CopyButton text={referralCode} label="Copy" />
        </div>
      </div>
    </Panel>
  );
}
