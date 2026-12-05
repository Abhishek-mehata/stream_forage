#include <stdio.h>

//
int main()
{

    int num = 10;
    int primes[num];
    int count = 0;

    // creating an array of prime numbers from 2 to +ve num
    for (int i = 2; i < num; i++)
    {
        int is_prime = 1;

        for (int j = 2; j < i; j++)
        {
            if (i % j == 0)
            {
                is_prime = 0;
                break;
            }
        }

        if (is_prime)
        {
            primes[count] = i;
            count++;
        }
    };

    // checking if the sum of the prime numbers is equal to the given number
    for (int i = 0; i < count; i++)
    {
        for (int j = 0; j < count; j++)
        {
            if (primes[i] + primes[j] == num)
            {
                printf("YES");
                return 0;
            }
        }
    }

    // printf("No two prime numbers found that sum up to %d\n", num);
    printf("NO");

    return 0;
}