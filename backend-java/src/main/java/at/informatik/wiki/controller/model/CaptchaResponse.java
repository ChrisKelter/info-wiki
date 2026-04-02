package at.informatik.wiki.controller.model;

/**
 * {@link CaptchaResponse} is a POJO for the response data of
 * the Google Recaptcha Verify
 * @author Christopher Kelter
 * @version 1.0
 */
public class CaptchaResponse {
    private boolean success;    // whether this request was a valid reCAPTCHA token for your site
    private String challengeTs; // timestamp of the challenge load (ISO format yyyy-MM-dd'T'HH:mm:ssZZ)
    private double score;   // the score for this request (0.0 - 1.0)
    private String action;  // the action name for this request (important to verify)
    private String hostname;    // the hostname of the site where the reCAPTCHA was solved

    public CaptchaResponse() {

    }

    public boolean isSuccess() {
        return success;
    }

    public void setSuccess(boolean success) {
        this.success = success;
    }

    public String getChallengeTs() {
        return challengeTs;
    }

    public void setChallengeTs(String challengeTs) {
        this.challengeTs = challengeTs;
    }

    public double getScore() {
        return score;
    }

    public void setScore(double score) {
        this.score = score;
    }

    public String getAction() {
        return action;
    }

    public void setAction(String action) {
        this.action = action;
    }

    public String getHostname() {
        return hostname;
    }

    public void setHostname(String hostname) {
        this.hostname = hostname;
    }
}
