import AuthService from "../auth/service";
import FetchProfileUseCase from "../../application/use-cases/profile/fetch-profile";
import ProfileEntity from "../../domain/profile/profile.entity";
import EnsureAvatarUseCase from "../../application/use-cases/profile/ensure-avatar";

export class ProfileService {

    private profile: ProfileEntity | null = null;

    constructor(
        private readonly authService: AuthService,
        private readonly fetchProfileUseCase: FetchProfileUseCase,
        private readonly ensureAvatarUseCase: EnsureAvatarUseCase,
    ) {
    }

    async fetchProfile(): Promise<ProfileEntity> {
        if (this.profile) {
            return this.profile;
        }
        await this.authService.ensureAuthenticated();

        const profile = await this.fetchProfileUseCase.execute(this.authService.accessToken);

        if (!profile) {
            throw new Error("Profile does not exists");
        }
        // logger.log(profile);
        this.profile = await this.ensureAvatarUseCase.execute(this.authService.accessToken, profile);

        return this.profile;
    }
}

export default ProfileService;
