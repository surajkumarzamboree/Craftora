<?php

declare(strict_types=1);

namespace Craftora\Middleware;

use Craftora\Core\Request;
use Craftora\Core\Response;
use Craftora\Exceptions\AuthorizationException;

class ApprovedSellerMiddleware
{
    private SellerMiddleware $seller;

    public function __construct(SellerMiddleware $seller)
    {
        $this->seller = $seller;
    }

    public function handle(Request $request, callable $next): Response
    {
        return $this->seller->handle($request, function (Request $req) use ($next) {
            $profile = $req->getAttribute('seller_profile');

            if (!$profile) {
                throw new AuthorizationException('Seller profile not found. Please complete profile registration.');
            }

            if ($profile['verification_status'] === 'PENDING') {
                throw new AuthorizationException('Your seller profile is currently pending administrator verification.');
            }

            if ($profile['verification_status'] === 'REJECTED') {
                $reason = $profile['rejection_reason'] ? ": {$profile['rejection_reason']}" : '.';
                throw new AuthorizationException("Your seller profile has been rejected{$reason}");
            }

            if ($profile['verification_status'] !== 'APPROVED') {
                throw new AuthorizationException('Your seller profile has not been approved.');
            }

            return $next($req);
        });
    }
}
