import ProfileEntity from "../../domain/profile/profile.entity";

/**
 * Профиль, под которым играет бот.
 */
export interface CurrentProfile {
    fetchProfile(): Promise<ProfileEntity>;
}

export default CurrentProfile;
