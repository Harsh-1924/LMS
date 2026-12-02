import React from 'react';
import { Link } from 'react-router-dom';
import NavBar from './screens/NavBar';               // adjust paths to match your project
import Footer from './component/Footer';
import robot from "../src/assets/not-found-robot.webp"

export default function NotFound() {
    return (
        <>
            <NavBar />
            <main className="flex min-h-[70vh] flex-col items-center justify-center bg-white px-6 py-16 text-center text-black">
                <h1 className="text-[7rem] font-extrabold leading-none tracking-tight text-[#f04800] md:text-[12rem]">
                    404
                </h1>

                {/* mix-blend-multiply hides the image's white background on any light page */}
                <img
                    src={robot}
                    alt="A sad robot with a blank screen for a head, sitting on the ground"
                    width="320"
                    height="320"
                    className="-mt-2 w-60 mix-blend-multiply md:w-80"
                />

                <h2 className="mt-4 text-2xl font-bold md:text-3xl">Page not found</h2>
                <p className="mt-2 max-w-md text-black/70">
                    The page you're looking for doesn't exist or may have moved.
                </p>

                <div className="mt-8 flex flex-wrap justify-center gap-3">
                    <Link
                        to="/"
                        className="inline-block bg-[#f04800] px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110"
                    >
                        Go to home
                    </Link>
                    <Link
                        to="/courses"
                        className="inline-block border border-black/20 px-6 py-3 text-sm font-semibold text-black transition hover:border-black"
                    >
                        Browse courses
                    </Link>
                </div>
            </main>
            <Footer />
        </>
    );
}