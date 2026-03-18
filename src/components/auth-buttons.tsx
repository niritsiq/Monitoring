"use client";

import { signIn, signOut } from "next-auth/react";

type Props = {
    isAuthed: boolean;
};

export function AuthButtons({ isAuthed }: Props) {
    if (!isAuthed) {
        return (
            <button
                className="rounded-lg bg-tide px-4 py-2 font-semibold text-white hover:opacity-90"
                onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
            >
                Sign in with Google
            </button>
        );
    }

    return (
        <button
            className="rounded-lg border border-ink px-4 py-2 font-semibold text-ink hover:bg-foam"
            onClick={() => signOut({ callbackUrl: "/" })}
        >
            Sign out
        </button>
    );
}
