import { auth } from "@/auth";
import { NafathLoginForm } from "@/components/nafath-login-form";
import { SignOutButton } from "@/components/sign-out-button";


export default async function Home() {
  const session = await auth();

  return (
    <div className="flex min-h-screen items-center justify-center bg-linear-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <main className="w-full max-w-md space-y-8 rounded-2xl bg-white p-10 shadow-xl dark:bg-gray-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Nafath Authentication
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Secure login with Nafath ID
          </p>
        </div>

        {session?.user ? (
          <div className="space-y-6">
            <div className="rounded-lg bg-green-50 p-4 dark:bg-green-900/20">
              <p className="text-sm font-medium text-green-800 dark:text-green-300">
                ✓ Successfully authenticated
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-center space-x-4">
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt="Profile"
                    className="h-16 w-16 rounded-full"
                  />
                )}
                <div>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    {session.user.name || "User"}
                  </p>
                  {session.user.email && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {session.user.email}
                    </p>
                  )}
                  {session.user.nationalId && (
                    <p className="text-xs text-gray-500 dark:text-gray-500">
                      National ID: {session.user.nationalId}
                    </p>
                  )}
                </div>
              </div>
            </div>

            <SignOutButton />
          </div>
        ) : (
          <div className="space-y-6">
            <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                Enter your National ID to authenticate with Nafath
              </p>
            </div>

            <NafathLoginForm />

            <div className="text-center">
              <p className="text-xs text-gray-500">
                Powered by Nafath - Saudi National Single Sign-On
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
