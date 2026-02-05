
import Link from 'next/link'

export default function ErrorPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen">
            <h1 className="text-2xl font-bold mb-4">Authentication Error</h1>
            <p className="text-muted-foreground mb-6">Sorry, something went wrong during the login process.</p>
            <Link href="/login" className="text-blue-500 hover:underline">
                Back to Login
            </Link>
        </div>
    )
}
