import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { BrandMark } from "@/components/BrandMark";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col items-start justify-center gap-5 bg-hero px-6 text-hero-foreground sm:px-16">
      <BrandMark />
      <h1 className="text-5xl font-extrabold leading-tight">This page isn't here</h1>
      <p>The link may be old, or the address may have a typo.</p>
      <Button asChild size="lg">
        <Link to="/">Go to the home page</Link>
      </Button>
    </div>
  );
};

export default NotFound;
