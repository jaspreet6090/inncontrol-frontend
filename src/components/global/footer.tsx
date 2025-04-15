export default function Footer() {
    return (
        <footer className="bg-background border-t py-4 lg:py-8 ">
            <div className="container">
           <span className="text-sm text-center block"> &copy; {new Date().getFullYear()} InnControl. All rights reserved.</span>
            </div>
        </footer>
    );
}