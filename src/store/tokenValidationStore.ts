import {create} from 'zustand';

type TokenValidationState = {
    retryCount: number;
    retryTokenValidation: () => void;
};

export const useTokenValidationStore = create<TokenValidationState>(set => ({
    retryCount: 0,
    retryTokenValidation: () =>
        set(state => ({retryCount: state.retryCount + 1})),
}));
